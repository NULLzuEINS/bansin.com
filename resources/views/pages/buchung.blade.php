@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="31">
                <b><span class="ueberschrift">Ferienwohnung jetzt buchen</span></b>
            </td>
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%">
                <hr size="1" color="#f0f0f0">
                <span class="inhalt">
                    <p>
                        Buchen Sie Ihre Ferienwohnung in der Villa Cosima direkt online:
                    </p>
                    <p>
                        <a href="https://www.ostsee-ferienwohnungen.de/o1397" target="_blank" class="buchungs-btn">
                            Jetzt buchen auf ostsee-ferienwohnungen.de &raquo;
                        </a>
                    </p>
                    <p>
                        Oder <a href="{{ route('kontakt') }}">kontaktieren Sie uns</a> direkt für eine persönliche Anfrage.
                    </p>
                    <p>
                        Schauen Sie sich auch unsere <a href="{{ route('preise') }}">Preisübersicht</a> an.
                    </p>
                </span>
            </td>
        </tr>
    </tbody>
</table>
@endsection
