<?php

use InPost\Izi\Upgrade\FileRemoverTrait;
use InPost\Izi\Upgrade\TranslationImporterTrait;

if (!defined('_PS_VERSION_')) {
    exit;
}

require_once __DIR__ . '/FileRemoverTrait.php';
require_once __DIR__ . '/TranslationImporterTrait.php';

class InPostIziUpdater_3_6_0
{
    use FileRemoverTrait;
    use TranslationImporterTrait;

    private const CLASSES_TO_REMOVE = [
        izi\prestashop\Product\Util\DescriptionFormatter::class, // marked as @internal
    ];

    public function __construct(Module $module, string $psVersion = _PS_VERSION_)
    {
        $this->module = $module;
        $this->psVersion = $psVersion;
    }

    public static function create(Module $module): self
    {
        return new self($module);
    }

    public function upgrade(): bool
    {
        return $this->importTranslations()
            && $this->removeClasses(self::CLASSES_TO_REMOVE);
    }
}

/**
 * @param InPostIzi $module
 */
function upgrade_module_3_6_0(Module $module): bool
{
    return InPostIziUpdater_3_6_0::create($module)->upgrade();
}
