<?php

namespace Tests\Feature\Api\V1;

use App\Models\User;
use Tests\TestCase;

class UserEndpointTest extends TestCase
{
    public function test_user_endpoint_requires_authentication_and_returns_json(): void
    {
        $this->get('/api/v1/user')
            ->assertUnauthorized()
            ->assertJson(['message' => 'Unauthenticated.']);
    }

    public function test_authenticated_user_can_access_the_user_endpoint(): void
    {
        $user = new User([
            'name' => 'SPA User',
            'email' => 'spa-user@example.test',
        ]);

        $this->actingAs($user)
            ->getJson('/api/v1/user')
            ->assertOk()
            ->assertJsonPath('name', 'SPA User')
            ->assertJsonPath('email', 'spa-user@example.test');
    }
}
