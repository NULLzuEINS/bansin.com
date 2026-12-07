@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="31">
                <b><span class="ueberschrift">Grundriss der Ferienwohnung</span></b>
            </td>
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%">
                <hr size="1" color="#f0f0f0">
                <span class="inhalt">
                    <p>
                        Die Ferienwohnung in der Villa Cosima befindet sich im 1. Stockwerk und umfasst ca. 43 m².
                    </p>
                    <p>
                        <img src="{{ asset('bilder/ansicht/grundriss/grundriss.jpg') }}"
                             alt="Grundriss der Ferienwohnung Villa Cosima"
                             style="max-width:450px; border:1px solid #ccc;">
                    </p>
                    <p>
                        <a href="{{ route('ansicht') }}">Zurück zur Ausstattungsübersicht &raquo;</a>
                    </p>
                </span>
            </td>
        </tr>
    </tbody>
</table>
@endsection
