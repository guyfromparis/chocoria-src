exports.up = async (knex) => {
    await knex.schema.createTable('promo_code', (t) => {
        t.bigIncrements('id').primary();
        t.string('code', 32).notNullable().unique();
        t.string('currency_type', 16).notNullable();
        t.bigInteger('amount').notNullable();
        t.integer('max_uses').notNullable();
        t.integer('uses').notNullable().defaultTo(0);
        t.boolean('is_active').notNullable().defaultTo(true);
        t.bigInteger('created_by').notNullable().unsigned();
        t.dateTime('created_at').notNullable().defaultTo(knex.fn.now());
    });

    await knex.schema.createTable('promo_code_redemption', (t) => {
        t.bigIncrements('id').primary();
        t.bigInteger('promo_code_id').notNullable().unsigned()
            .references('id').inTable('promo_code').onDelete('CASCADE');
        t.bigInteger('user_id').notNullable().unsigned();
        t.dateTime('redeemed_at').notNullable().defaultTo(knex.fn.now());
        t.unique(['promo_code_id', 'user_id']);
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTable('promo_code_redemption');
    await knex.schema.dropTable('promo_code');
};
