<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\BelegungService;
use Illuminate\View\View;

class PageController extends Controller
{
    public function __construct(private BelegungService $belegung) {}

    public function home(): View
    {
        $season = $this->currentSeason();
        $prices = config('bansin.prices');

        return view('pages.home', compact('season', 'prices'));
    }

    public function preise(): View
    {
        $belegung   = $this->belegung->load();
        $monthNames = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];
        $monthsFull = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

        return view('pages.preise', compact('belegung', 'monthNames', 'monthsFull'));
    }

    public function ansicht(): View  { return view('pages.ansicht'); }
    public function service(): View  { return view('pages.service'); }
    public function usedom(): View   { return view('pages.usedom'); }
    public function bansin(): View   { return view('pages.bansin'); }
    public function impressum(): View { return view('pages.impressum'); }
    public function grundriss(): View { return view('pages.grundriss'); }
    public function foto(): View     { return view('pages.foto'); }
    public function webcam(): View   { return view('pages.webcam'); }
    public function ferien(): View   { return view('pages.ferien'); }
    public function schifffahrt(): View { return view('pages.schifffahrt'); }
    public function online(): View   { return view('pages.online'); }
    public function buchung(): View  { return view('pages.buchung'); }

    public function anreise(): View         { return view('pages.anreise'); }
    public function anreiseAuto(): View     { return view('pages.anreise-auto'); }
    public function anreiseBahn(): View     { return view('pages.anreise-bahn'); }
    public function anreiseBus(): View      { return view('pages.anreise-bus'); }
    public function anreiseFlugzeug(): View { return view('pages.anreise-flugzeug'); }
    public function anreiseSchiff(): View   { return view('pages.anreise-schiff'); }
    public function anreiseAutoUndBahn(): View { return view('pages.anreise-autoundbahn'); }

    private function currentSeason(): string
    {
        $md = (int) now()->format('nd'); // month * 100 + day approximation
        $m  = (int) now()->month;
        $d  = (int) now()->day;
        $md = $m * 100 + $d;

        if ($md >= 701 && $md <= 908) {
            return 'hs';
        }
        if (($md >= 509 && $md <= 630) || ($md >= 909 && $md <= 1018)) {
            return 'zs';
        }

        return 'vs';
    }
}
