@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="31">
                <b><span class="ueberschrift">Online Verfügbarkeit prüfen</span></b>
            </td>
            <td width="29%" height="25" rowspan="2" align="left" valign="top">
                <br><br><br><img height="135" alt="" src="{{ asset('bilder/bansin/beach.jpg') }}" hspace="20" class="rechtspalte">
            </td>
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%">
                <hr size="1" color="#f0f0f0">
                <span class="inhalt">
                    Wann auch immer Sie uns besuchen, Sie erwartet ein fairer Preis mit gutem Service.
                    Prüfen Sie die aktuelle Verfügbarkeit und buchen Sie direkt online:<br><br>

                    <a href="https://www.ostsee-ferienwohnungen.de/o1397" target="_blank" class="buchungs-btn">
                        Jetzt Verfügbarkeit prüfen &amp; buchen &raquo;
                    </a>

                    <br><br>
                    Oder schauen Sie sich unsere <a href="{{ route('preise') }}">Preisübersicht</a> an.
                </span>
            </td>
        </tr>
    </tbody>
</table>
@endsection
