@props(['type' => 'success'])
{{-- Alert-Box für Erfolgs- und Fehlermeldungen --}}
<br><br>
<div style="text-align:center;">
    <span class="{{ $type === 'success' ? 'intern-erlaeuterung' : 'erlaeuterung' }}">
        {{ $slot }}
    </span>
</div>
