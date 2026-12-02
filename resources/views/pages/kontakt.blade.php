@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="31">
                <b><span class="ueberschrift">Schreiben Sie uns!</span></b>
            </td>
            <td width="29%" height="25" rowspan="2" align="left" valign="top">
                <img height="135" alt="" src="{{ asset('bilder/bansin/beach.jpg') }}" vspace="20" hspace="20" class="rechtspalte">
            </td>
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%">
                <hr size="1" color="#f0f0f0">
                <span class="inhalt">

                @if(session('success'))
                    <br><br>
                    <div style="text-align:center;">
                        <span class="intern-erlaeuterung">
                            Ein Dankeschön für Ihre Email.<br>
                            Die Nachricht wird, wenn nötig, schnellst möglich beantwortet.<br>
                            Die Email wurde versandt an: {{ config('bansin.email') }}<br><br>
                            Mit freundlichen Grüßen<br>
                            {{ config('bansin.name') }}
                        </span>
                    </div>
                @else
                    <form name="kontaktformular" method="post" action="{{ route('kontakt.send') }}">
                        @csrf
                        <table border="0" width="300">
                            <tr><td>Name: </td></tr>
                            <tr><td><input type="text" size="52" name="name" value="{{ old('name') }}" class="w-[300px]"></td></tr>
                            @error('name')<tr><td><span style="color:red;font-size:9pt;">{{ $message }}</span></td></tr>@enderror

                            <tr><td>E-Mail Adresse: </td></tr>
                            <tr><td><input type="text" size="52" name="email" value="{{ old('email') }}" class="w-[300px]"></td></tr>
                            @error('email')<tr><td><span style="color:red;font-size:9pt;">{{ $message }}</span></td></tr>@enderror

                            <tr><td>Postadresse: </td></tr>
                            <tr><td><input type="text" size="52" name="adresse" value="{{ old('adresse') }}" class="w-[300px]"></td></tr>

                            <tr><td>Telefon/Faxnummer: </td></tr>
                            <tr><td><input type="text" size="52" name="telefon" value="{{ old('telefon') }}" class="w-[300px]"></td></tr>

                            <tr><td>Betreff: </td></tr>
                            <tr><td><input type="text" size="52" name="betreff" value="{{ old('betreff') }}" class="w-[300px]"></td></tr>
                            @error('betreff')<tr><td><span style="color:red;font-size:9pt;">{{ $message }}</span></td></tr>@enderror

                            <tr><td>Nachricht: </td></tr>
                            <tr><td><textarea name="nachricht" rows="5" cols="51" wrap="hard" class="w-[300px]">{{ old('nachricht') }}</textarea></td></tr>
                            @error('nachricht')<tr><td><span style="color:red;font-size:9pt;">{{ $message }}</span></td></tr>@enderror

                            <tr><td align="left"><input type="submit" value="Abschicken" class="w-[300px]"></td></tr>
                        </table>
                    </form>
                @endif

                </span>
            </td>
        </tr>
    </tbody>
</table>
@endsection
