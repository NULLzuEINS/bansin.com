<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\View\View;

class ContactController extends Controller
{
    public function show(): View
    {
        return view('pages.kontakt');
    }

    public function send(Request $request): RedirectResponse|View
    {
        $data = $request->validate([
            'name'       => ['required', 'string', 'max:200'],
            'email'      => ['required', 'email', 'max:200'],
            'adresse'    => ['nullable', 'string', 'max:300'],
            'telefon'    => ['nullable', 'string', 'max:50'],
            'betreff'    => ['required', 'string', 'max:200'],
            'nachricht'  => ['required', 'string', 'max:5000'],
        ]);

        $to      = config('bansin.email');
        $bcc     = config('bansin.email_copy');
        $subject = 'Betreff: ' . $data['betreff'];

        $headers  = 'From: ' . config('bansin.website') . ' <' . $to . ">\r\n";
        $headers .= 'Reply-To: ' . $data['email'] . "\r\n";
        $headers .= 'Bcc: ' . $bcc . "\r\n";
        $headers .= "Content-Type: text/plain; charset=utf-8\r\n";

        $body = implode("\n", [
            'Neue Nachricht von ' . $data['name'],
            '',
            'Von:      ' . $data['name'] . ' <' . $data['email'] . '>',
            'Adresse:  ' . ($data['adresse'] ?? '–'),
            'Telefon:  ' . ($data['telefon'] ?? '–'),
            'Betreff:  ' . $data['betreff'],
            '',
            $data['nachricht'],
            '',
            '---',
            now()->format('d.m.Y – H:i:s') . ' Uhr',
        ]);

        mail($to, $subject, $body, $headers);

        return redirect()->route('kontakt')->with('success', true);
    }
}
