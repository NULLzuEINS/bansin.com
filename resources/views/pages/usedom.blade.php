@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr>
            <td align="left" valign="top">
                <table cellspacing="0" cellpadding="0" width="100%" border="0">
                    <tbody>
                        <tr bgcolor="#ffffff">
                            <td valign="top" width="71%" height="41">
                                <b>Usedom die Sonneninsel!</b>
                            </td>
                            <td width="29%" height="25" rowspan="2" align="left" valign="top">
                                <div align="right"><br><br>
                                    <img src="{{ asset('bilder/partner1.jpg') }}" alt="" width="128" height="85">
                                </div>
                            </td>
                        </tr>
                        <tr bgcolor="#ffffff">
                            <td valign="top" width="71%" height="260">
                                <span class="inhalt">
                                    Mit durchschnittlich 1906 Stunden hat die zweitgrößte deutsche Insel die höchste Sonnenscheindauer in Deutschland.
                                    Die Insel Usedom (445 qkm) erreicht man von Ostern bis September mit dem Schiff von Göhren nach Peenemünde
                                    oder mit dem Auto. Wie an einer Perlenschnur reihen sich an der Küste die Orte Ahlbeck, Heringsdorf, Bansin,
                                    Ückeritz, Kölpinsee, Koserow, Zempin, Zinnowitz, Trassenheide und Karlshagen auf. Das Flair der altehrwürdigen
                                    Seebäder vermittelt einen individuellen Charme und lässt das kaiserliche Seebad der vorletzten Jahrhundertwende erahnen.
                                    Nicht unbesucht sollte man den Ort Peenemünde lassen, wo sich auf dem Gelände der ehemals streng geheimen
                                    Heeresversuchsanstalt eine einmalige Ausstellung über die Entwicklungsgeschichte der deutschen Luft- und Raumfahrt
                                    sowie ein U-Boot Museum befindet.
                                </span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </td>
        </tr>
    </tbody>
</table>
@endsection
