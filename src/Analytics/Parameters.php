<?php

declare(strict_types=1);

namespace izi\prestashop\Analytics;

final class Parameters
{
    public const GOOGLE_CLIENT_ID = 'client_id';
    public const GOOGLE_CLICK_ID = 'gclid';
    public const FACEBOOK_CLICK_ID = 'fbclid';
    public const TIK_TOK_CLICK_ID = 'ttclid';

    private const VALUE_PATTERN = '/^[A-Za-z0-9._~=\-]{1,512}$/D';

    private function __construct()
    {
    }

    /**
     * @param mixed $value
     */
    public static function isValidValue($value): bool
    {
        return \is_string($value) && 1 === preg_match(self::VALUE_PATTERN, $value);
    }
}
