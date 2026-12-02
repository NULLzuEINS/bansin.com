@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td height="41" colspan="2" valign="top">
                <b><span class="ueberschrift">Anreisen mit System!</span></b>
            </td>
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top" width="55%">
                <hr size="1" color="#f0f0f0" class="trenner">
                @include('partials.anreise-nav')
                <br>
                <span class="inhalt">
                    Mit der Bahn kommen Sie stressfrei zu Ihrem Erholungsurlaub.
                    Der nächste Bahnhof ist <strong>Seebad Bansin</strong> (Strecke Swinemünde–Heringsdorf–Bansin).<br><br>
                    Fahrpläne und Tickets: <a href="https://www.bahn.de" target="_blank">www.bahn.de</a>
                </span>
            </td>
            <td valign="top" width="45%"></td>
        </tr>
    </tbody>
</table>
@endsection
