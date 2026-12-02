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
                    Hier haben Sie die Möglichkeit, Ihre Fahrtroute direkt von Ihrem "Heimathafen" zu planen.
                    Weiter unten sehen Sie eine Übersicht nach Himmelsrichtungen.
                </span>
                <br><br>

                <table border="0" cellpadding="0" cellspacing="0" width="435">
                    <tr><td width="435" bgcolor="#3399cc" class="headlines"><font color="#ffffff">Straßenanbindung</font></td></tr>
                </table>

                <table width="435" border="0" cellspacing="0" cellpadding="0">
                    <tr>
                        <td colspan="2" bgcolor="#f0f0f0"><br>
                            <table cellspacing="0" cellpadding="5" width="350">
                                <tr bgcolor="#CCCCCC"><td colspan="3" class="erlaeuterung"><b>Von Süden</b></td></tr>
                                <tr><td width="350" bgcolor="#FFFFFF" class="erlaeuterung">
                                    Sie benutzen die Autobahn Richtung Stettin (A 11), dann über den neuen Abschnitt der A 20 bis Pasewalk,
                                    weiter über die B 109 nach Anklam oder Wolgast.<br>
                                    Oder Sie fahren aus Richtung Berlin, Abzweig Birkenwerder, die B 96 bis kurz hinter Jarmen und biegen
                                    dort nach rechts ab, Richtung Gützkow, auf die B 111 nach Wolgast und weiter auf die Insel.<br><br>
                                    Wollen Sie nun in den südlichen Teil Usedoms (Usedom, Ahlbeck, Heringsdorf, Bansin),
                                    empfiehlt es sich, hinter Anklam die B 110 über Zecherin zu nehmen.
                                </td></tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td colspan="2" bgcolor="#f0f0f0">
                            <table cellspacing="0" cellpadding="5" width="350">
                                <tr bgcolor="#CCCCCC"><td colspan="3" class="erlaeuterung"><b>Von Westen</b></td></tr>
                                <tr><td width="350" bgcolor="#FFFFFF" class="erlaeuterung">
                                    Kommend aus Richtung Hamburg auf der A1 über Lübeck, fahren Sie über die B104 auf die A20,
                                    verlassen die Autobahn bei Tessin und fahren die B 110 über Demmin, bis Jarmen.<br><br>
                                    Dann auf die B 96 (Richtung Greifswald), nach ca. 5 km rechts ab auf die B 111 über Gützkow,
                                    Möckowberg (Ampelkreuzung) in Richtung Wolgast (Brücke) auf die Insel.
                                </td></tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td colspan="2" bgcolor="#f0f0f0">
                            <table cellspacing="0" cellpadding="5" width="350">
                                <tr bgcolor="#CCCCCC"><td colspan="3" class="erlaeuterung"><b>Brücken-Öffnungszeiten</b></td></tr>
                                <tr>
                                    <td width="150" bgcolor="#FFFFFF" class="erlaeuterung">
                                        <strong>Zecheriner Brücke (B 110)</strong><br>
                                        05.35 – 05.50 Uhr<br>
                                        08.35 – 08.50 Uhr<br>
                                        12.35 – 12.50 Uhr<br>
                                        16.35 – 16.50 Uhr<br>
                                        20.35 – 20.50 Uhr
                                    </td>
                                    <td width="139" bgcolor="#FFFFFF" class="erlaeuterung">
                                        <strong>Wolgaster Brücke (B 111)</strong><br>
                                        05.20 – 05.50 Uhr<br>
                                        08.40 – 09.10 Uhr<br>
                                        12.40 – 13.10 Uhr<br>
                                        16.40 – 17.10 Uhr<br>
                                        20.40 – 21.10 Uhr<br>
                                        23.30 n. Anmeldung
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>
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
