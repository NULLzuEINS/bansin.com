@props([
    'title',
    'image'  => null,
    'imageAlt' => '',
    'colspan' => null,
])
{{-- Wiederverwendbares Seiten-Layout: Überschrift + optionales Seitenbild + Inhalt --}}
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td valign="top" height="31"
                @if($image) width="71%" @elseif($colspan) colspan="{{ $colspan }}" @endif>
                <b><span class="ueberschrift">{{ $title }}</span></b>
            </td>
            @if($image)
            <td width="29%" height="25" rowspan="2" align="left" valign="top">
                <br><br><br>
                <img height="135" alt="{{ $imageAlt }}" src="{{ asset($image) }}" hspace="20" class="rechtspalte">
            </td>
            @endif
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top" @if($image) width="71%" @endif>
                <hr size="1" color="#f0f0f0" class="trenner">
                <span class="inhalt">
                    {{ $slot }}
                </span>
            </td>
            @if($image)
            <td valign="top" width="29%"></td>
            @endif
        </tr>
    </tbody>
</table>
