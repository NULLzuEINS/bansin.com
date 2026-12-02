@extends('layouts.app')

@section('content')
<table cellspacing="0" cellpadding="0" width="100%" border="0">
    <tbody>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%" height="31">
                <b><span class="ueberschrift">Live-Webcam Usedom</span></b>
            </td>
        </tr>
        <tr bgcolor="#ffffff">
            <td valign="top" width="71%">
                <hr size="1" color="#f0f0f0">
                <span class="inhalt">
                    <div style="margin: 10px 0;">
                        <img
                            src="http://www.mein-strandkorb.com/usedom/LiveCam/webcam.jpg"
                            alt="Live-Webcam Aalbeck"
                            width="384"
                            height="256"
                            style="border: 1px solid #ccc;">
                        <p>Blick auf die Strandpromenade in Aalbeck</p>
                    </div>
                </span>
            </td>
        </tr>
    </tbody>
</table>
@endsection
