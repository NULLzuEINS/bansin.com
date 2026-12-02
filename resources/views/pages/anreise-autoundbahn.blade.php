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
                    Die Kombination Auto und Bahn ist eine komfortable und umweltfreundliche Variante:
                    Fahren Sie mit der Bahn bis Heringsdorf oder Bansin und mieten Sie vor Ort ein Fahrrad
                    oder Fahrzeug für Ausflüge.<br><br>
                    Fahrradverleih ist auf Anfrage verfügbar – sprechen Sie uns gerne an über das
                    <a href="{{ route('kontakt') }}">Kontaktformular</a>.
                </span>
            </td>
            <td valign="top" width="45%"></td>
        </tr>
    </tbody>
</table>
@endsection
