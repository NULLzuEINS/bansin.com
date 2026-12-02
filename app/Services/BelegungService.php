<?php

declare(strict_types=1);

namespace App\Services;

class BelegungService
{
    private string $dataFile;

    public function __construct()
    {
        $this->dataFile = storage_path('app/belegung.json');

        // Fallback: altes data/-Verzeichnis im Projektroot
        if (!file_exists($this->dataFile)) {
            $legacy = base_path('data/belegung.json');
            if (file_exists($legacy)) {
                $this->dataFile = $legacy;
            }
        }
    }

    public function load(): ?array
    {
        if (!file_exists($this->dataFile)) {
            return null;
        }

        $json = json_decode(file_get_contents($this->dataFile), true);

        if (!$json || !isset($json['years'])) {
            return null;
        }

        return $json;
    }

    public function getDataFilePath(): string
    {
        return $this->dataFile;
    }

    public function getDayStatus(?array $belegung, int $year, int $month, int $day): string
    {
        if (!$belegung) {
            return '';
        }

        $monthNames = ['Jan', 'Feb', 'Mär', 'Apr', 'Mai', 'Jun', 'Jul', 'Aug', 'Sep', 'Okt', 'Nov', 'Dez'];

        return $belegung['years'][$year][$monthNames[$month - 1]][$day] ?? '';
    }
}
