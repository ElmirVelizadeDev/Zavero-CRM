<?php

namespace Tests\Feature;

use Tests\TestCase;

class SpaAuthenticationInfrastructureTest extends TestCase
{
    public function test_csrf_cookie_endpoint_allows_the_configured_frontend_origin_with_credentials(): void
    {
        $this->withHeaders([
            'Origin' => 'http://localhost:5173',
            'Access-Control-Request-Method' => 'GET',
        ])->options('/sanctum/csrf-cookie')
            ->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173')
            ->assertHeader('Access-Control-Allow-Credentials', 'true');
    }

    public function test_csrf_cookie_endpoint_does_not_reflect_an_unconfigured_origin(): void
    {
        $this->withHeaders([
            'Origin' => 'http://localhost:5174',
            'Access-Control-Request-Method' => 'GET',
        ])->options('/sanctum/csrf-cookie')
            ->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', 'http://localhost:5173');
    }
}
