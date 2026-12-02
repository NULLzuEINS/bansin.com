@extends('layouts.app')

@section('content')
<x-page-section title="Herzlich Willkommen in den Ferien!" image="bilder/bansin/beach.jpg">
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
    <br><br>
    Hier können Sie in gemütlicher Atmosphäre an meeres-frischer Luft großartig entspannen
    und genießen. In einer gemütlichen, großzügig ausgestatteten Ferienwohnung mit allem
    drum und dran. Die Villa Cosima in Bansin. Überzeugen Sie sich selbst und wagen Sie
    einen kleinen Rundgang auf unseren Seiten.
</x-page-section>
@endsection
