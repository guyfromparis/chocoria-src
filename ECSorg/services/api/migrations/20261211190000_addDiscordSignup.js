exports.up = async (knex) => {
    await knex.schema.alterTable('user', (table) => {
        table.string('discord_user_id', 24).nullable();
        table.unique(['discord_user_id'], 'user_discord_user_id_unique');
    });
};

exports.down = async (knex) => {
    await knex.schema.alterTable('user', (table) => {
        table.dropUnique(['discord_user_id'], 'user_discord_user_id_unique');
        table.dropColumn('discord_user_id');
    });
};
