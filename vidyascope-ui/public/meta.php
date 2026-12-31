<?php
/**
 * VidyaScope - Server-Side Dynamic Meta, Open Graph, Twitter Card & Canonical Injector
 *
 * Social crawlers (WhatsApp, LinkedIn, X, Telegram, Facebook) and first-pass search bots
 * do not execute React JavaScript. This script serves the compiled Vite index.html with
 * exact per-page <title>, <meta name="description">, <link rel="canonical">, og:*, twitter:*,
 * and JSON-LD injected directly from live MongoDB via the VidyaScope API (with 10-min cache).
 */

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: public, max-age=300, must-revalidate');

$siteUrl = 'https://vidyascope.com';
$apiBase = 'https://api.vidyascope.com/api/public';
$defaultImage = $siteUrl . '/logo.png';
$indexFile = __DIR__ . '/index.html';

if (!file_exists($indexFile)) {
    http_response_code(404);
    echo 'Application build not found.';
    exit;
}

$html = file_get_contents($indexFile);
if ($html === false) {
    http_response_code(500);
    exit;
}

// Parse requested path & query safely
$requestUri = $_SERVER['REQUEST_URI'] ?? '/';
$parsedUrl = parse_url($requestUri);
$path = $parsedUrl['path'] ?? '/';
if ($path !== '/' && substr($path, -1) === '/') {
    $path = rtrim($path, '/');
}
$queryParams = [];
if (!empty($parsedUrl['query'])) {
    parse_str($parsedUrl['query'], $queryParams);
}

// Fetch JSON from backend API with lightweight temp file cache
function fetchApiJson($url, $cacheKey, $ttl = 600) {
    $cacheDir = sys_get_temp_dir() . '/vidyascope_meta_cache';
    if (!is_dir($cacheDir)) {
        @mkdir($cacheDir, 0755, true);
    }
    $cacheFile = $cacheDir . '/' . md5($cacheKey) . '.json';

    if (file_exists($cacheFile) && (time() - filemtime($cacheFile) < $ttl)) {
        $cached = @file_get_contents($cacheFile);
        if ($cached !== false) {
            $decoded = json_decode($cached, true);
            if (is_array($decoded)) return $decoded;
        }
    }

    $body = false;
    if (function_exists('curl_init')) {
        $ch = curl_init();
        curl_setopt($ch, CURLOPT_URL, $url);
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_TIMEOUT, 4);
        curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 2);
        curl_setopt($ch, CURLOPT_FOLLOWLOCATION, true);
        curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
        curl_setopt($ch, CURLOPT_USERAGENT, 'VidyaScope-MetaProxy/1.0 (+https://vidyascope.com)');
        $resp = curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        if ($code === 200 && !empty($resp)) {
            $body = $resp;
        }
    }

    if ($body === false && ini_get('allow_url_fopen')) {
        $ctx = stream_context_create([
            'http' => ['timeout' => 4, 'header' => "User-Agent: VidyaScope-MetaProxy/1.0\r\n"],
        ]);
        $resp = @file_get_contents($url, false, $ctx);
        if (!empty($resp)) {
            $body = $resp;
        }
    }

    if ($body !== false) {
        $decoded = json_decode($body, true);
        if (is_array($decoded)) {
            @file_put_contents($cacheFile, $body);
            return $decoded;
        }
    }

    // Return stale cache if API timed out
    if (file_exists($cacheFile)) {
        $stale = @file_get_contents($cacheFile);
        if ($stale !== false) {
            $decoded = json_decode($stale, true);
            if (is_array($decoded)) return $decoded;
        }
    }

    return null;
}

function cleanText($val) {
    if ($val === null) return '';
    $s = trim(preg_replace('/\s+/', ' ', strip_tags((string)$val)));
    if ($s === '' || $s === '0' || preg_match('/^(n\/?a|not available|none|null)$/i', $s)) {
        return '';
    }
    return $s;
}

function clipText($str, $max = 160) {
    $str = cleanText($str);
    if (strlen($str) <= $max) return $str;
    return rtrim(substr($str, 0, $max - 1)) . '…';
}

function eAttr($str) {
    return htmlspecialchars((string)$str, ENT_QUOTES | ENT_HTML5, 'UTF-8');
}

// Defaults (Homepage)
$meta = [
    'title' => 'VidyaScope — Compare Colleges, Fees, Cutoffs & Placements in India',
    'description' => 'Compare 400+ verified colleges and universities across India by real course fees, NIRF rankings, NAAC grades, entrance exams, cutoffs, and placement records.',
    'canonical' => $siteUrl . ($path === '/' ? '/' : $path),
    'image' => $defaultImage,
    'type' => 'website',
    'jsonLd' => null,
];

// Static Route Presets
$staticRoutes = [
    '/' => [
        'title' => 'VidyaScope — Compare Colleges, Fees, Cutoffs & Placements in India',
        'description' => 'Compare 400+ verified colleges and universities across India by real course fees, NIRF rankings, NAAC grades, entrance exams, cutoffs, and placement records.',
    ],
    '/colleges' => [
        'title' => 'Top Colleges & Universities in India — Fees, NIRF Rank & Placements | VidyaScope',
        'description' => 'Browse and filter verified Engineering, Management, Medical, Law, Design, and Science colleges across India by state, ownership, fees, and NIRF rank.',
    ],
    '/categories' => [
        'title' => 'Explore Colleges by Stream & Field of Study | VidyaScope',
        'description' => 'Discover top Indian colleges grouped by Engineering, MBA, Medical, Law, Architecture, Pharmacy, and Arts & Humanities.',
    ],
    '/courses' => [
        'title' => 'Top Degree Courses in India — B.Tech, MBA, MBBS, BBA, LLB & More | VidyaScope',
        'description' => 'Compare degree programs, duration, eligibility, entrance exams, and career scope across undergraduate and postgraduate courses in India.',
    ],
    '/compare' => [
        'title' => 'Compare Indian Colleges Side-by-Side — Fees, Placements & Cutoffs | VidyaScope',
        'description' => 'Compare up to 4 Indian colleges side-by-side across NIRF rank, tuition fees, average & highest placement packages, and accepted exams.',
    ],
    '/exams' => [
        'title' => 'Top Entrance Exams in India 2027 — Dates, Eligibility & Pattern | VidyaScope',
        'description' => 'Check exam dates, eligibility, syllabus highlights, application windows, and accepting colleges for JEE, NEET, CUET, CAT, XAT, CLAT, BITSAT & GATE.',
    ],
    '/career-guide' => [
        'title' => 'Career Roadmaps & Guides for Indian Students | VidyaScope',
        'description' => 'Honest, step-by-step career roadmaps covering entrance exams, college choices, real salary bands, and long-term growth across major Indian careers.',
    ],
    '/blogs' => [
        'title' => 'Admission News, Exam Guides & College Insights | VidyaScope Blog',
        'description' => 'Read practical guides on JEE, NEET, CUET, CAT, college counseling, and campus selection across India.',
    ],
    '/counseling' => [
        'title' => 'Free College Admission Counseling | VidyaScope',
        'description' => 'Get personalized college shortlisting, fee breakdown, and admission counseling for top Indian universities.',
    ],
    '/shortlist' => [
        'title' => 'Your Shortlisted Colleges | VidyaScope',
        'description' => 'Review and compare the colleges you have saved on VidyaScope.',
    ],
];

if (isset($staticRoutes[$path])) {
    $meta['title'] = $staticRoutes[$path]['title'];
    $meta['description'] = $staticRoutes[$path]['description'];
}

// 1. Dynamic College Detail: /colleges/<slug>
if (preg_match('#^/colleges/([^/]+)$#', $path, $m)) {
    $slug = rawurldecode($m[1]);
    $meta['canonical'] = $siteUrl . '/colleges/' . rawurlencode($slug);
    $data = fetchApiJson($apiBase . '/colleges/' . rawurlencode($slug), 'college_' . $slug, 600);
    if (!empty($data['success']) && !empty($data['college'])) {
        $c = $data['college'];
        $name = cleanText($c['name'] ?? '');
        $location = cleanText($c['location'] ?? '');
        $fees = cleanText($c['totalFees'] ?? '');
        $avgPkg = cleanText($c['avgPackage'] ?? '');
        $nirf = cleanText($c['nirfRank'] ?? '');
        $naac = cleanText($c['naacGrade'] ?? '');

        $seoTitle = cleanText($c['seoTitle'] ?? '');
        $metaDesc = cleanText($c['metaDescription'] ?? '');

        if ($seoTitle !== '') {
            $meta['title'] = $seoTitle;
        } elseif ($name !== '') {
            $meta['title'] = $name . ': Fees, Cutoffs & Placements' . ($nirf !== '' ? ' | NIRF ' . $nirf : '') . ' | VidyaScope';
        }

        if ($metaDesc !== '') {
            $meta['description'] = clipText($metaDesc, 165);
        } else {
            $parts = [];
            if ($name !== '') $parts[] = $name . ($location !== '' ? " ($location)" : '');
            if ($fees !== '') $parts[] = "Fees: $fees";
            if ($avgPkg !== '') $parts[] = "Avg Package: $avgPkg";
            if ($nirf !== '') $parts[] = "NIRF $nirf";
            if ($naac !== '') $parts[] = "NAAC $naac";
            $meta['description'] = count($parts) > 1
                ? clipText(implode(' • ', $parts) . '. Courses, cutoffs, admissions & campus gallery on VidyaScope.', 165)
                : clipText($c['description'] ?? "Explore $name fees, courses, cutoffs, and placements on VidyaScope.", 165);
        }

        $img = cleanText($c['image'] ?? '');
        $logo = cleanText($c['logo'] ?? '');
        // Prefer real campus photo over auto-generated placeholder text banner
        if ($img !== '' && !preg_match('/e_colorize:|l_text:/i', $img)) {
            $meta['image'] = $img;
        } elseif ($logo !== '') {
            $meta['image'] = $logo;
        } elseif ($img !== '') {
            $meta['image'] = $img;
        }

        $schema = [
            '@context' => 'https://schema.org',
            '@type' => 'CollegeOrUniversity',
            'name' => $name,
            'url' => $meta['canonical'],
            'description' => $meta['description'],
        ];
        if (!empty($meta['image'])) $schema['image'] = $meta['image'];
        if ($logo !== '') $schema['logo'] = $logo;
        if ($location !== '') {
            $schema['address'] = [
                '@type' => 'PostalAddress',
                'addressLocality' => $location,
                'addressCountry' => 'IN',
            ];
        }
        $meta['jsonLd'] = $schema;
    }
}
// 2. Dynamic Blog Detail: /blogs/<slug>
elseif (preg_match('#^/blogs/([^/]+)$#', $path, $m)) {
    $slug = rawurldecode($m[1]);
    $meta['canonical'] = $siteUrl . '/blogs/' . rawurlencode($slug);
    $meta['type'] = 'article';
    $data = fetchApiJson($apiBase . '/blogs/' . rawurlencode($slug), 'blog_' . $slug, 600);
    if (!empty($data['success']) && !empty($data['blog'])) {
        $b = $data['blog'];
        $title = cleanText($b['seoTitle'] ?? '') ?: (cleanText($b['title'] ?? '') . ' | VidyaScope');
        $desc = cleanText($b['metaDescription'] ?? '') ?: cleanText($b['excerpt'] ?? $b['title'] ?? '');
        $meta['title'] = $title;
        $meta['description'] = clipText($desc, 165);
        $img = cleanText($b['coverImage'] ?? $b['image'] ?? '');
        if ($img !== '') $meta['image'] = $img;
    }
}
// 3. Dynamic Exam Detail: /exams?exam=<slug>
elseif ($path === '/exams' && !empty($queryParams['exam'])) {
    $examSlug = trim((string)$queryParams['exam']);
    $meta['canonical'] = $siteUrl . '/exams?exam=' . rawurlencode($examSlug);
    $data = fetchApiJson($apiBase . '/exams', 'all_exams', 900);
    if (!empty($data['success']) && !empty($data['exams']) && is_array($data['exams'])) {
        foreach ($data['exams'] as $ex) {
            if (($ex['slug'] ?? '') === $examSlug || ($ex['id'] ?? '') === $examSlug) {
                $exName = cleanText($ex['name'] ?? $ex['shortName'] ?? '');
                $exBody = cleanText($ex['conductingBody'] ?? '');
                $exDate = cleanText($ex['examDate'] ?? '');
                $meta['title'] = "$exName — Dates, Eligibility, Pattern & Syllabus | VidyaScope";
                $meta['description'] = clipText(
                    cleanText($ex['overview'] ?? '') ?:
                    "$exName" . ($exBody ? " conducted by $exBody." : '.') . ($exDate ? " Exam Date: $exDate." : '') . " Check eligibility, syllabus, and accepting colleges.",
                    165
                );
                break;
            }
        }
    }
}
// 4. Dynamic Career Guide Detail: /career-guide?id=<slug>
elseif ($path === '/career-guide' && !empty($queryParams['id'])) {
    $guideSlug = trim((string)$queryParams['id']);
    $meta['canonical'] = $siteUrl . '/career-guide?id=' . rawurlencode($guideSlug);
    $meta['type'] = 'article';
    $data = fetchApiJson($apiBase . '/career-guides/' . rawurlencode($guideSlug), 'guide_' . $guideSlug, 600);
    if (!empty($data['success']) && !empty($data['guide'])) {
        $g = $data['guide'];
        $gTitle = cleanText($g['title'] ?? '');
        $meta['title'] = "$gTitle — Career Roadmap, Salary & Exams in India | VidyaScope";
        $meta['description'] = clipText($g['summary'] ?? $g['shortDescription'] ?? '', 165);
        $img = cleanText($g['image'] ?? '');
        if ($img !== '') $meta['image'] = $img;
    }
}

// Strip existing dynamic meta tags from index.html so we never emit duplicates
$html = preg_replace('/<title>.*?<\/title>\s*/is', '', $html);
$html = preg_replace('/<meta\s+name=["\']description["\'][^>]*>\s*/i', '', $html);
$html = preg_replace('/<link\s+rel=["\']canonical["\'][^>]*>\s*/i', '', $html);
$html = preg_replace('/<meta\s+property=["\']og:(type|url|title|description|image)["\'][^>]*>\s*/i', '', $html);
$html = preg_replace('/<meta\s+name=["\']twitter:(title|description|image)["\'][^>]*>\s*/i', '', $html);

$injectedTags = "\n"
    . '  <title>' . eAttr($meta['title']) . "</title>\n"
    . '  <meta name="description" content="' . eAttr($meta['description']) . "\" />\n"
    . '  <link rel="canonical" href="' . eAttr($meta['canonical']) . "\" />\n"
    . '  <meta property="og:type" content="' . eAttr($meta['type']) . "\" />\n"
    . '  <meta property="og:url" content="' . eAttr($meta['canonical']) . "\" />\n"
    . '  <meta property="og:title" content="' . eAttr($meta['title']) . "\" />\n"
    . '  <meta property="og:description" content="' . eAttr($meta['description']) . "\" />\n"
    . '  <meta property="og:image" content="' . eAttr($meta['image']) . "\" />\n"
    . '  <meta name="twitter:title" content="' . eAttr($meta['title']) . "\" />\n"
    . '  <meta name="twitter:description" content="' . eAttr($meta['description']) . "\" />\n"
    . '  <meta name="twitter:image" content="' . eAttr($meta['image']) . "\" />\n";

if (!empty($meta['jsonLd'])) {
    $injectedTags .= '  <script id="vidyascope-jsonld" type="application/ld+json">'
        . json_encode($meta['jsonLd'], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE)
        . "</script>\n";
}

// Inject right before </head>
$pos = stripos($html, '</head>');
if ($pos !== false) {
    $html = substr_replace($html, $injectedTags, $pos, 0);
}

echo $html;
