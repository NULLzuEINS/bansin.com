@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="31">
                <b><span class="ueberschrift">Fotogalerie Villa Cosima</span></b>
            </td>
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top">
                <hr size="1" color="#f0f0f0">
                <span class="inhalt">
                    @php
                        $fotos = [
                            ['src' => 'bilder/vilaacosima.jpg',  'alt' => 'Die Villa Cosima'],
                            ['src' => 'bilder/innenraum.jpg',    'alt' => 'Komfortable Sitzgelegenheit'],
                            ['src' => 'bilder/bansin/beach.jpg', 'alt' => 'Strand Bansin'],
                        ];
                    @endphp
                    <div style="display:flex; flex-wrap:wrap; gap:12px;">
                        @foreach($fotos as $foto)
                            <div style="text-align:center;">
                                <img src="{{ asset($foto['src']) }}"
                                     alt="{{ $foto['alt'] }}"
                                     style="max-width:200px; max-height:150px; border:1px solid #ccc;">
                                <p style="font-size:9pt; margin:4px 0;">{{ $foto['alt'] }}</p>
                            </div>
                        @endforeach
                    </div>
                    <p style="margin-top:16px;">
                        Mehr Fotos finden Sie auf
                        <a href="https://www.ostsee-ferienwohnungen.de/o1397" target="_blank">ostsee-ferienwohnungen.de</a>.
                    </p>
                </span>
            </td>
        </tr>
    </tbody>
</table>
@endsection
