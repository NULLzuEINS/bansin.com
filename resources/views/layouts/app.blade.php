<!DOCTYPE html>
<html lang="de">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ config('bansin.website') }} – {{ config('bansin.title') }}</title>
    <meta name="description" content="{{ config('bansin.website') }} – {{ config('bansin.title') }}">
    <meta name="keywords" content="ferienwohnung,appartement,usedom,bansin,zinnowitz,heeringsdorf,ostsee,vermietung,urlaub,meer,villa,fotos,fahrrad,service">
    <meta name="robots" content="{{ $robots ?? 'index,follow' }}">
    <meta name="Content-Language" content="de">
    <meta name="revisit-after" content="20 days">
    <meta name="copyright" content="lademann-behm">
    <link rel="stylesheet" href="{{ asset('css/styles.css') }}?v={{ filemtime(public_path('css/styles.css')) }}">
</head>

<body text="#000000" vlink="#333333" alink="#333333" link="#333333" bgcolor="#f2f2f2">
    <div class="layout-center">
        <div class="layout-wrapper">
            <header class="layout-topbar">
                <div class="layout-topbar-spacer-l">&nbsp;</div>
                <div class="layout-topbar-title">{{ config('bansin.title') }}</div>
                <div class="layout-topbar-spacer-r">&nbsp;</div>
            </header>
            <div class="layout-banner" style="background-image:url({{ asset('bilder/banner/' . now()->format('H') . 'kopf.jpg') }})">&nbsp;</div>
            <div class="layout-content-area">
                <div>
                    <br>
                    <div class="layout-row">
                        <nav class="layout-col-nav">
                            <div class="nav-block">
                                <div class="nav-block-header">
                                    <span>Ferienwohnung</span>
                                    <img height="5" src="{{ asset('bilder/ecke1.gif') }}" width="5" alt="">
                                </div>
                                <div class="nav-block-item"><a href="{{ route('home') }}">Eingangsbereich</a></div>
                                <div class="nav-block-item"><a href="{{ route('ansicht') }}">Appartement</a></div>
                                <div class="nav-block-item"><a href="{{ route('preise') }}">Preise</a></div>
                                <div class="nav-block-item"><a href="{{ route('service') }}">Service</a></div>
                                <div class="nav-block-item"><a href="{{ route('anreise') }}">Anreise</a></div>
                                <div class="nav-block-footer">
                                    <img height="5" src="{{ asset('bilder/ecke2rechts.gif') }}" width="5" alt="">
                                </div>
                            </div>
                            <br>
                            <div class="nav-block">
                                <div class="nav-block-header">
                                    <span>Information</span>
                                    <img height="5" src="{{ asset('bilder/ecke1.gif') }}" width="5" alt="">
                                </div>
                                <div class="nav-block-item"><a href="{{ route('usedom') }}">Usedom</a></div>
                                <div class="nav-block-item"><a href="{{ route('bansin') }}">Bansin</a></div>
                                <div class="nav-block-item"><a href="{{ route('kontakt') }}">Email</a></div>
                                <div class="nav-block-item"><a href="{{ route('impressum') }}">Impressum</a></div>
                                <div class="nav-block-footer">
                                    <img height="5" src="{{ asset('bilder/ecke2rechts.gif') }}" width="5" alt="">
                                </div>
                            </div>
                        </nav>
                        <main class="layout-col-content">
                            @yield('content')
                        </main>
                    </div>
                    <br>
                </div>
            </div>
            <footer class="layout-footer">
                &copy; 2003–{{ now()->year }} by NULLzuEINS Inh. André Lademann
            </footer>
        </div>
        <p>&nbsp;</p>
    </div>
</body>
</html>
