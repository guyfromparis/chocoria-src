exports.up = async (knex) => {
    await knex.schema.createTable('site_event', (t) => {
        t.bigIncrements('id').primary();
        t.string('topic', 100).notNullable();
        t.string('text', 1000).notNullable();
        t.string('image_url', 2048).notNullable();
        t.bigInteger('created_by').notNullable().unsigned();
        t.dateTime('created_at').notNullable().defaultTo(knex.fn.now());
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTable('site_event');
};
