'use strict';

import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcrypt';

/** @type {import('sequelize-cli').Migration} */
export const up = async (queryInterface, Sequelize) => {
    // Hash password once for demo
    const passwordHash = await bcrypt.hash('password123', 10);

    // Create Users
    const user1Id = uuidv4();
    const user2Id = uuidv4();
    const user3Id = 'e72b84c8-7243-41c4-84a9-2d6a2a358e86';

    const users = [
        {
            id: user1Id,
            username: 'admin',
            email: 'admin@example.com',
            password: passwordHash,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: user2Id,
            username: 'john_doe',
            email: 'john@example.com',
            password: passwordHash,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: user3Id,
            username: 'test',
            email: 'test1@example.com',
            password: passwordHash,
            createdAt: new Date(),
            updatedAt: new Date()
        }
    ];

    await queryInterface.bulkInsert('Users', users, {});

    // Create Smart Compost Bins linked to Users
    const bins = [
        {
            id: uuidv4(),
            name: 'Bin Alpha',
            location: 'Campus North',
            user_id: user1Id,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: uuidv4(),
            name: 'Bin Beta',
            location: 'Campus South',
            user_id: user2Id,
            createdAt: new Date(),
            updatedAt: new Date()
        },
        {
            id: '30a6ec00-bff0-4c9d-bb3a-b3eff019ea70',
            name: 'CompostBin Test',
            location: 'Test UGM',
            user_id: user3Id,
            createdAt: new Date(),
            updatedAt: new Date()
        }
    ];

    await queryInterface.bulkInsert('SmartCompostBins', bins, {});
};
export const down = async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('compost_batches', null, {}); // must come first
    await queryInterface.bulkDelete('SmartCompostBins', null, {});
    await queryInterface.bulkDelete('Users', null, {});
};

