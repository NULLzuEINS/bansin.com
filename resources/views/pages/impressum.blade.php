@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="31">
                <b><span class="ueberschrift">Ferienappartment "Villa Cosima"</span></b>
            </td>
            <td width="29%" height="25" rowspan="2" align="left" valign="top"></td>
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="10">
                <hr size="1" color="#f0f0f0" class="trenner">
                <span class="inhalt">
                    <table border="0" width="100%">
                        <tr valign="top">
                            <td>Vermieter</td>
                            <td>
                                Roland Lademann<br>
                                Am Rehpfad 16 A<br>
                                16321 Bernau<br>
                                Telefon 033 387 580 10<br>
                                Mobil 0163 439 22 95<br>
                                Telefax 033 387 561 06<br>
                                Email <a href="{{ route('kontakt') }}">{{ config('bansin.email') }}</a><br>
                                Internet <a href="http://bansin.com" target="ferien">{{ config('bansin.website') }}</a><br>
                            </td>
                        </tr>
                        <tr valign="top">
                            <td>Internet</td>
                            <td>
                                <table border="0" width="100%">
                                    <tr>
                                        <td>Inhalt</td>
                                        <td><a href="mailto:r.lademann@aol.de">Roland Lademann</a></td>
                                    </tr>
                                    <tr>
                                        <td>Webdesign</td>
                                        <td><a href="mailto:gefangen@web.de">Andr&eacute; Lademann</a></td>
                                    </tr>
                                    <tr>
                                        <td>Webhosting</td>
                                        <td>Coolify / Docker</td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                </span>
            </td>
            <td><img height="135" alt="" src="{{ asset('bilder/sonnenstuhl.gif') }}" width="120" vspace="20" hspace="20" class="rechtspalte"></td>
        </tr>
    </tbody>
</table>
@endsection
