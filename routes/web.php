<?php

use App\Http\Controllers\ContactController;
use App\Http\Controllers\PageController;
use Illuminate\Support\Facades\Route;

Route::get('/', [PageController::class, 'home'])->name('home');
Route::get('/appartement', [PageController::class, 'ansicht'])->name('ansicht');
Route::get('/preise', [PageController::class, 'preise'])->name('preise');
Route::get('/service', [PageController::class, 'service'])->name('service');
Route::get('/usedom', [PageController::class, 'usedom'])->name('usedom');
Route::get('/bansin', [PageController::class, 'bansin'])->name('bansin');
Route::get('/impressum', [PageController::class, 'impressum'])->name('impressum');
Route::get('/grundriss', [PageController::class, 'grundriss'])->name('grundriss');
Route::get('/fotos', [PageController::class, 'foto'])->name('foto');
Route::get('/webcam', [PageController::class, 'webcam'])->name('webcam');
Route::get('/ferien', [PageController::class, 'ferien'])->name('ferien');
Route::get('/schifffahrt', [PageController::class, 'schifffahrt'])->name('schifffahrt');
Route::get('/online', [PageController::class, 'online'])->name('online');
Route::get('/buchung', [PageController::class, 'buchung'])->name('buchung');

Route::get('/anreise', [PageController::class, 'anreise'])->name('anreise');
Route::get('/anreise/auto', [PageController::class, 'anreiseAuto'])->name('anreise.auto');
Route::get('/anreise/bahn', [PageController::class, 'anreiseBahn'])->name('anreise.bahn');
Route::get('/anreise/bus', [PageController::class, 'anreiseBus'])->name('anreise.bus');
Route::get('/anreise/flugzeug', [PageController::class, 'anreiseFlugzeug'])->name('anreise.flugzeug');
Route::get('/anreise/schiff', [PageController::class, 'anreiseSchiff'])->name('anreise.schiff');
Route::get('/anreise/auto-und-bahn', [PageController::class, 'anreiseAutoUndBahn'])->name('anreise.auto-und-bahn');

Route::get('/kontakt', [ContactController::class, 'show'])->name('kontakt');
Route::post('/kontakt', [ContactController::class, 'send'])->name('kontakt.send');

// Alte .php-URLs weiterleiten (SEO-Kompatibilität)
Route::permanentRedirect('/index.php', '/');
Route::permanentRedirect('/ansicht.php', '/appartement');
Route::permanentRedirect('/preise.php', '/preise');
Route::permanentRedirect('/service.php', '/service');
Route::permanentRedirect('/anreise.php', '/anreise');
Route::permanentRedirect('/usedom.php', '/usedom');
Route::permanentRedirect('/bansin.php', '/bansin');
Route::permanentRedirect('/impressum.php', '/impressum');
Route::permanentRedirect('/mailform.php', '/kontakt');
Route::permanentRedirect('/grundriss.php', '/grundriss');
Route::permanentRedirect('/foto.php', '/fotos');
Route::permanentRedirect('/webcam.php', '/webcam');
Route::permanentRedirect('/ferien.php', '/ferien');
Route::permanentRedirect('/schifffahrt.php', '/schifffahrt');
Route::permanentRedirect('/online.php', '/online');
Route::permanentRedirect('/onlinereservierung.php', '/buchung');
Route::permanentRedirect('/anreise-auto.php', '/anreise/auto');
Route::permanentRedirect('/anreise-bahn.php', '/anreise/bahn');
Route::permanentRedirect('/anreise-bus.php', '/anreise/bus');
Route::permanentRedirect('/anreise-flugzeug.php', '/anreise/flugzeug');
Route::permanentRedirect('/anreise-schiff.php', '/anreise/schiff');
Route::permanentRedirect('/anreise-autoundbahn.php', '/anreise/auto-und-bahn');
