@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="31">
                <b><span class="ueberschrift">eine gute Partnerschaft!</span></b>
            </td>
            <td width="29%" height="25" rowspan="2" align="left" valign="top">
                <img height="135" alt="" src="{{ asset('bilder/sonnenstuhl.gif') }}" width="120" vspace="20" hspace="20" class="rechtspalte">
            </td>
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="10">
                <hr size="1" color="#f0f0f0" class="trenner">
                <span class="inhalt">
                    <br>
                    Wir sind für Sie telefonisch Erreichbar und beraten Sie, vor und während Ihres Aufenthaltes,
                    rund zur Auswahl Ihrer Ferienwohnung und Feriengestaltung.
                    <br><br>

                    Roland Lademann<br>
                    Am Rehpfad 16 A<br>
                    16321 Bernau<br>
                    Telefon 033 387 580 10<br>
                    Mobil 0163 439 22 95<br>
                    Telefax 033 387 561 06<br>
                    Email <a href="{{ route('kontakt') }}">{{ config('bansin.email') }}</a><br><br>

                    Und Vorort steht ihnen zusätzlich Herrn Holger Müller als Ansprechpartner zur Verfügung.
                </span>
            </td>
            <td></td>
        </tr>
    </tbody>
</table>
@endsection
