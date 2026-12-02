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
            <td valign="top" width="55%" height="260">
                <hr size="1" color="#f0f0f0" class="trenner">
                @include('partials.anreise-nav')
                <br>
                <span class="inhalt">
                    Viele Wege führen zur Villa Cosima. Wie wollen Sie anreisen?
                    <p style="text-align:center;">
                        Villa Cosima<br>
                        Badstraße 18<br>
                        17429 Seeheilbad Bansin
                    </p>
                </span>
            </td>
            <td valign="top" width="45%">
                <div align="right">
                    <br><br>
                    <img src="{{ asset('bilder/karte-usedom.gif') }}" alt="Karte von Usedom" width="100" hspace="5" border="0"><br>
                    <br>
                    <img src="{{ asset('bilder/karte-bansin.gif') }}" alt="Karte von Bansin" width="100" hspace="5" border="0">
                </div>
            </td>
        </tr>
    </tbody>
</table>
@endsection
