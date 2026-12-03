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
                    Von Ostern bis September können Sie mit dem Schiff von Göhren nach Peenemünde fahren
                    und die Insel Usedom auf dem Wasserweg erleben.<br><br>
                    Aktuelle Fahrpläne bei der Weißen Flotte:
                    <a href="https://www.seebruecke-heringsdorf.de" target="_blank">www.seebruecke-heringsdorf.de</a>
                </span>
            </td>
            <td valign="top" width="45%"></td>
        </tr>
    </tbody>
</table>
@endsection
