exports.up = async (knex) => {
    await knex.schema.alterTable('promo_code', (t) => {
        t.string('reward_type', 16).notNullable().defaultTo('Currency');
        t.bigInteger('reward_asset_id').nullable();
    });
};

exports.down = async (knex) => {
    await knex.schema.alterTable('promo_code', (t) => {
        t.dropColumn('reward_asset_id');
        t.dropColumn('reward_type');
    });
};
