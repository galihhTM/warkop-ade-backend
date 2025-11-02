'use strict';

module.exports = {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register(/*{ strapi }*/) {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  async bootstrap({ strapi }) {
    try {
      const { Server } = require('socket.io');

      // Gunakan server HTTP milik Strapi
      const httpServer = strapi.server.httpServer;

      if (!httpServer) {
        strapi.log.error('❌ HTTP server tidak ditemukan. Socket.io gagal diinisialisasi.');
        return;
      }

      // Inisialisasi socket.io
      const io = new Server(httpServer, {
        cors: {
          origin: '*', // ⚠️ ganti dengan domain frontend kamu di production
          methods: ['GET', 'POST'],
        },
      });

      // Simpan agar bisa diakses di seluruh Strapi
      strapi.io = io;

      io.on('connection', (socket) => {
        strapi.log.info(`🟢 Socket connected: ${socket.id}`);

        socket.on('disconnect', () => {
          strapi.log.info(`🔴 Socket disconnected: ${socket.id}`);
        });
      });

      // Dengarkan perubahan data di model order
      strapi.db.lifecycles.subscribe({
        models: ['api::order.order'], // pastikan nama koleksi sesuai modelmu

        async afterCreate(event) {
          const created = event.result;
          io.emit('order:created', created);
          strapi.log.info(`📦 Emit order:created => ${created.id}`);
        },

        async afterUpdate(event) {
          const updated = event.result;
          io.emit('order:updated', updated);
          strapi.log.info(`♻️ Emit order:updated => ${updated.id}`);
        },
      });

      strapi.log.info('🚀 Socket.io berhasil diinisialisasi dan lifecycle order terdaftar.');
    } catch (error) {
      strapi.log.error('❌ Gagal menginisialisasi socket.io:', error);
    }
  },
};
