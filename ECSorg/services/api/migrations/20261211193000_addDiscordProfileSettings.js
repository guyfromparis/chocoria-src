exports.up = async (knex) => {
    await knex.schema.alterTable('user', (table) => {
        table.string('discord_username', 32).nullable();
        table.string('discord_global_name', 64).nullable();
        table.string('discord_avatar_hash', 128).nullable();
        table.boolean('discord_profile_visible').notNullable().defaultTo(false);
    });
};

exports.down = async (knex) => {
    await knex.schema.alterTable('user', (table) => {
        table.dropColumn('discord_username');
        table.dropColumn('discord_global_name');
        table.dropColumn('discord_avatar_hash');
        table.dropColumn('discord_profile_visible');
    });
};
