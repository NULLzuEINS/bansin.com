@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="31">
                <font face="Verdana, Arial, Helvetica, sans-serif" color="#333333" size="2">
                    <b><span class="ueberschrift">Herzlich Willkommen in den Ferien!</span></b>
                </font>
            </td>
            <td width="29%" height="25" rowspan="2" align="left" valign="top">
                <br><br><br><img height="135" alt="" src="{{ asset('bilder/bansin/beach.jpg') }}" hspace="20" class="rechtspalte">
            </td>
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="10">
                <hr size="1" color="#f0f0f0" class="trenner">
                <font face="Verdana, Arial, Helvetica, sans-serif" size="2">
                    <span class="inhalt">
                        Hier können Sie in gemütlicher Atmosphäre an meeres-frischer Luft großartig entspannen
                        und genießen. In einer gemütlichen, großzügig ausgestatteten Ferienwohnung mit allem
                        drum und dran. Die Villa Cosima in Bansin. Überzeugen Sie sich selbst und wagen Sie
                        einen kleinen Rundgang auf unseren Seiten.
                    </span>
                </font>
            </td>
        </tr>
        <tr>
            <td valign="top" bgcolor="#ffffff">
                <font size="2" face="Verdana, Arial, Helvetica, sans-serif">
                    <span class="inhalt">
                        @if($season === 'hs')
                            Zur Zeit ist Hauptsaison. Sie können sich bei uns in der Villa Cosima
                            für nur <b>{{ $prices['main'] }} €</b> am Tag einmieten und wundervolle
                            Momente in Bansin und auf Usedom erleben.
                        @elseif($season === 'zs')
                            Zur Zeit ist Zwischensaison. Sie können sich bei uns in der Villa Cosima
                            für nur <b>{{ $prices['mid'] }} €</b> am Tag einmieten und wundervolle
                            Momente in Bansin und auf Usedom erleben.
                        @else
                            Zur Zeit haben wir die Vorsaison. Das heißt für Sie, dass Sie ein Schnäppchen
                            machen können. Denn anlässlich der etwas frischeren Jahreszeit haben wir die
                            Preise für Sie gesenkt. Sie können sich bei uns in der Villa Cosima
                            für nur <b>{{ $prices['off'] }} €</b> am Tag einmieten und wundervolle
                            Momente in Bansin und auf Usedom erleben.
                        @endif
                    </span>
                </font>
            </td>
            <td valign="top" width="29%"></td>
        </tr>
    </tbody>
</table>
@endsection
