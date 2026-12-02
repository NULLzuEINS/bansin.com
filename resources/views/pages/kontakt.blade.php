@extends('layouts.app')

@section('content')
<x-page-section title="Schreiben Sie uns!" image="bilder/bansin/beach.jpg" image-alt="Bansin Strand">
    @if(session('success'))
        <x-alert type="success">
            Ein Dankeschön für Ihre Email.<br>
            Die Nachricht wird, wenn nötig, schnellst möglich beantwortet.<br>
            Die Email wurde versandt an: {{ config('bansin.email') }}<br><br>
            Mit freundlichen Grüßen<br>
            {{ config('bansin.name') }}
        </x-alert>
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
</x-page-section>
@endsection
