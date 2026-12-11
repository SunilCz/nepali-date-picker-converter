<?php
// Run: php test/php.test.php   (exit code 1 on failure)
require __DIR__ . '/../php/NepaliDateConverter.php';

$failed = 0;
function check(string $name, bool $ok): void { global $failed; if (!$ok) { $failed++; echo "FAIL $name\n"; } }
function throws(callable $fn): bool { try { $fn(); } catch (InvalidArgumentException $e) { return true; } return false; }

check('1970-01-01 BS -> 1913-04-13', NepaliDateConverter::bsToAd(1970, 1, 1)->format('Y-m-d') === '1913-04-13');
check('1990-10-02 BS -> 1934-01-15', NepaliDateConverter::bsToAd('1990-10-02')->format('Y-m-d') === '1934-01-15');
check('2099-12-30 BS -> 2043-04-13', NepaliDateConverter::bsToAd('2099/12/30')->format('Y-m-d') === '2043-04-13');
check('adToBs 2026-12-11', NepaliDateConverter::adToBs('2026-12-11') === ['year' => 2083, 'month' => 8, 'day' => 25]);
check('adToBs first day', NepaliDateConverter::adToBs('1913-04-13') === ['year' => 1970, 'month' => 1, 'day' => 1]);

// the old bug: dates before 1913-04-13 returned a wrong BS date instead of failing
check('adToBs before range throws (1913-04-12)', throws(fn() => NepaliDateConverter::adToBs('1913-04-12')));
check('adToBs before range throws (1900-01-01)', throws(fn() => NepaliDateConverter::adToBs('1900-01-01')));
check('adToBs after range throws (2043-04-14)', throws(fn() => NepaliDateConverter::adToBs('2043-04-14')));
check('adToBs garbage throws', throws(fn() => NepaliDateConverter::adToBs('not a date')));

// caller's object must not be modified
$d = new DateTime('2026-12-11 15:30:00');
NepaliDateConverter::adToBs($d);
check('adToBs leaves caller DateTime untouched', $d->format('H:i') === '15:30');
check('adToBs accepts DateTimeImmutable', NepaliDateConverter::adToBs(new DateTimeImmutable('2026-12-11'))['day'] === 25);

// validation
foreach ([[2080, 1, 0], [2080, 1, 32], [2080, 0, 1], [2080, 14, 1], [2080, 1, -5], [1969, 1, 1], [2100, 1, 1]] as [$y, $m, $dd]) {
    check("bsToAd($y,$m,$dd) throws", throws(fn() => NepaliDateConverter::bsToAd($y, $m, $dd)));
}
foreach (['2080-05', 'garbage', '', '2080-01-32', '2080-13-01'] as $str) {
    check("bsToAd('$str') throws", throws(fn() => NepaliDateConverter::bsToAd($str)));
}
check('bsToAd(2080, 1.5, 1) throws', throws(fn() => NepaliDateConverter::bsToAd(2080, 1.5, 1)));

// round trip every day
$bad = 0;
$y = 1970;
foreach ((new ReflectionMethod('NepaliDateConverter', 'getNepaliMonthsData'))->invoke(null) as $months) {
    foreach ($months as $mi => $len) {
        for ($dd = 1; $dd <= $len; $dd++) {
            $back = NepaliDateConverter::adToBs(NepaliDateConverter::bsToAd($y, $mi + 1, $dd));
            if ($back !== ['year' => $y, 'month' => $mi + 1, 'day' => $dd]) $bad++;
        }
    }
    $y++;
}
check("round trip 1970-2099 ($bad mismatches)", $bad === 0);

echo $failed ? "$failed PHP check(s) FAILED\n" : "PHP checks passed\n";
exit($failed ? 1 : 0);
