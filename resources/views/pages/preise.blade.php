@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="31">
                <b><span class="ueberschrift">Ein fairer Preis!</span></b>
            </td>
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%">
                <hr size="1" color="#f0f0f0">
                <span class="inhalt">

                    <table class="preis-uebersicht">
                        <tr><td colspan="3"><b>Preis pro Übernachtung *</b></td></tr>
                        <tr>
                            <td bgcolor="#3399CC"><font color="#ffffff">HS</font></td>
                            <td bgcolor="#3399CC"><font color="#ffffff">Hauptsaison</font></td>
                            <td bgcolor="#3399CC" align="right"><b><font color="#ffffff">&euro; 80,00</font></b></td>
                        </tr>
                        <tr>
                            <td bgcolor="#FFCC33">ZS</td>
                            <td bgcolor="#FFCC33">Zwischensaison</td>
                            <td bgcolor="#FFCC33" align="right"><b>&euro; 75,00</b></td>
                        </tr>
                        <tr>
                            <td bgcolor="#f0f0f0">VS</td>
                            <td bgcolor="#f0f0f0">Vorsaison</td>
                            <td bgcolor="#f0f0f0" align="right"><b>&euro; 52,00</b></td>
                        </tr>
                    </table>

                    <br>

                    <table class="detail-table">
                        <tr class="head"><td>Zeitraum</td><td>Preis / Nacht</td></tr>
                        <tr><td>01.01. &ndash; 18.03.</td><td>&euro; 52,00</td></tr>
                        <tr><td>19.03. &ndash; 02.04.</td><td>&euro; 60,00</td></tr>
                        <tr><td>03.04. &ndash; 08.05.</td><td>&euro; 65,00</td></tr>
                        <tr><td>09.05. &ndash; 30.06.</td><td>&euro; 75,00</td></tr>
                        <tr class="row-hs"><td>01.07. &ndash; 08.09.</td><td>&euro; 80,00</td></tr>
                        <tr><td>09.09. &ndash; 18.10.</td><td>&euro; 75,00</td></tr>
                        <tr><td>19.10. &ndash; 31.12.</td><td>&euro; 60,00</td></tr>
                    </table>

                    <br>

                    <b>Aktuelle Belegung &amp; Buchung</b><br>

                    @if($belegung)
                        @php
                            $today    = now();
                            $todayStr = $today->year . '-' . $today->month . '-' . $today->day;
                            $curYear  = $today->year;
                            $statusCss = [
                                'free'           => 'b-free',
                                'reserved'       => 'b-reserved',
                                'arrival_only'   => 'b-arrival',
                                'departure_only' => 'b-departure',
                            ];
                        @endphp
                        <div class="buchung-wrap">
                            @for($m = 1; $m <= 12; $m++)
                                @php
                                    $mName = $monthNames[$m - 1];
                                    if (!isset($belegung['years'][$curYear][$mName])) continue;
                                    $dt       = new DateTimeImmutable("$curYear-$m-01");
                                    $firstDow = (int)$dt->format('N');
                                    $daysInM  = (int)$dt->format('t');
                                @endphp
                                <div class="monat-block">
                                    <h4>{{ $monthsFull[$m - 1] }} {{ $curYear }}</h4>
                                    <table class="monat-cal">
                                        <tr>
                                            @foreach(['Mo','Di','Mi','Do','Fr','Sa','So'] as $wd)
                                                <th>{{ $wd }}</th>
                                            @endforeach
                                        </tr>
                                        @php $cell = 2 - $firstDow; @endphp
                                        @while($cell <= $daysInM)
                                        <tr>
                                            @for($col = 1; $col <= 7; $col++)
                                                @if($cell < 1 || $cell > $daysInM)
                                                    <td class="leer">&nbsp;</td>
                                                @else
                                                    @php
                                                        $status  = $belegung['years'][$curYear][$mName][$cell] ?? '';
                                                        $cls     = $statusCss[$status] ?? 'b-unknown';
                                                        $isToday = ($curYear . '-' . $m . '-' . $cell === $todayStr) ? ' today' : '';
                                                    @endphp
                                                    <td class="{{ $cls }}{{ $isToday }}">{{ $cell }}</td>
                                                @endif
                                                @php $cell++ @endphp
                                            @endfor
                                        </tr>
                                        @endwhile
                                    </table>
                                </div>
                            @endfor
                        </div>

                        <table class="legende">
                            <tr>
                                <td class="b-free">&nbsp;</td><td>Frei</td>
                                <td class="b-reserved">&nbsp;</td><td>Belegt</td>
                                <td class="b-arrival">&nbsp;</td><td>Nur Anreise</td>
                                <td class="b-departure">&nbsp;</td><td>Nur Abreise</td>
                            </tr>
                        </table>

                        <div class="beleg-updated">Aktualisiert: {{ $belegung['updated'] }}</div>

                        <a class="buchungs-btn" href="https://www.ostsee-ferienwohnungen.de/o1397" target="_blank">
                            Jetzt buchen auf ostsee-ferienwohnungen.de &raquo;
                        </a>
                    @else
                        <p class="erlaeuterung">
                            Belegungsdaten werden täglich aktualisiert.<br>
                            Aktuell keine Daten verfügbar.
                        </p>
                        <a class="buchungs-btn" href="https://www.ostsee-ferienwohnungen.de/o1397" target="_blank">
                            Jetzt buchen auf ostsee-ferienwohnungen.de &raquo;
                        </a>
                    @endif

                    <br><br>

                    <p class="erlaeuterung">
                        * zzgl. Nebenkosten:<br>
                        &ndash; Endreinigung &euro; 30,00<br>
                        &ndash; Kurtaxe &euro; 3,20 pro Person / Tag<br>
                        &ndash; Preise gelten für 2 Personen<br>
                        &ndash; Aufbettung: Erw. &euro; 12,00 / Tag, Kinder &euro; 6,00 / Tag<br>
                        &ndash; Bettwäsche: &euro; 9,00 / Person (auf Anfrage)
                    </p>

                    Falls Sie Fragen haben, schreiben Sie uns eine Email:
                    <a href="{{ route('kontakt') }}">HIER</a> klicken.

                </span>
            </td>
        </tr>
    </tbody>
</table>
@endsection
