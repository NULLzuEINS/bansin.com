@props(['url' => 'https://www.ostsee-ferienwohnungen.de/o1397'])
{{-- Externer Buchungs-Button --}}
<a class="buchungs-btn" href="{{ $url }}" target="_blank">
    {{ $slot ?? 'Jetzt buchen auf ostsee-ferienwohnungen.de &raquo;' }}
</a>
