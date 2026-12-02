<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Services\BelegungService;
use Illuminate\Console\Command;

class FetchBelegung extends Command
{
    protected $signature   = 'belegung:fetch';
    protected $description = 'Belegungskalender von ostsee-ferienwohnungen.de laden und speichern';

    private const SOURCE_URL = 'https://www.ostsee-ferienwohnungen.de/o1397';

    public function handle(BelegungService $service): int
    {
        $this->info('Lade Belegungsdaten…');

        $ctx  = stream_context_create(['http' => [
            'timeout'         => 15,
            'user_agent'      => 'Mozilla/5.0 (compatible; bansin.com-bot/1.0)',
            'follow_location' => true,
        ]]);
        $html = @file_get_contents(self::SOURCE_URL, false, $ctx);

        if ($html === false) {
            $this->error('Seite konnte nicht geladen werden.');
            return self::FAILURE;
        }

        // BelegungParser aus dem alten cron/-Verzeichnis wiederverwenden
        // (wird bei vollständiger Migration nach App\Services\BelegungParser verschoben)
        require_once base_path('cron/BelegungParser.php');
        $data = (new \Bansin\Cron\BelegungParser())->parse($html);

        if (empty($data)) {
            $this->error('Keine Kalenderdaten gefunden.');
            return self::FAILURE;
        }

        $output = [
            'updated' => now()->format('Y-m-d H:i:s'),
            'source'  => self::SOURCE_URL,
            'years'   => $data,
        ];

        $file = $service->getDataFilePath();
        @mkdir(dirname($file), 0755, true);

        if (file_put_contents($file, json_encode($output, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE)) === false) {
            $this->error('JSON konnte nicht geschrieben werden: ' . $file);
            return self::FAILURE;
        }

        $years = implode(', ', array_keys($data));
        $this->info("OK: Belegungsdaten für {$years} gespeichert.");

        return self::SUCCESS;
    }
}
