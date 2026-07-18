/**
 * Seed script for Jeopardy database
 * Run with: npm run db:seed
 */

const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding database...');

    // Create a sample game
    const game = await prisma.game.create({
        data: {
            title: 'Sample Jeopardy Game',
            description: 'A sample game with various trivia categories',
            isActive: true,
            categories: {
                create: [
                    {
                        name: 'Science',
                        displayOrder: 1,
                        questions: {
                            create: [
                                { clueText: 'This planet is known as the Red Planet', answer: 'What is Mars?', pointValue: 200 },
                                { clueText: 'This element has the atomic number 79', answer: 'What is Gold?', pointValue: 400 },
                                { clueText: 'This force keeps planets in orbit around the sun', answer: 'What is Gravity?', pointValue: 600 },
                                { clueText: 'This scientist developed the theory of general relativity', answer: 'Who is Albert Einstein?', pointValue: 800 },
                                { clueText: 'This subatomic particle has a negative charge', answer: 'What is an Electron?', pointValue: 1000, isDailyDouble: true },
                            ],
                        },
                    },
                    {
                        name: 'History',
                        displayOrder: 2,
                        questions: {
                            create: [
                                { clueText: 'This ancient wonder was located in Egypt', answer: 'What is the Great Pyramid of Giza?', pointValue: 200 },
                                { clueText: 'This war ended in 1945', answer: 'What is World War II?', pointValue: 400 },
                                { clueText: 'This document was signed in 1776', answer: 'What is the Declaration of Independence?', pointValue: 600 },
                                { clueText: 'This empire was ruled by Julius Caesar', answer: 'What is the Roman Empire?', pointValue: 800 },
                                { clueText: 'This wall fell in 1989, marking the end of the Cold War era', answer: 'What is the Berlin Wall?', pointValue: 1000 },
                            ],
                        },
                    },
                    {
                        name: 'Geography',
                        displayOrder: 3,
                        questions: {
                            create: [
                                { clueText: 'This is the largest continent by area', answer: 'What is Asia?', pointValue: 200 },
                                { clueText: 'This river is the longest in Africa', answer: 'What is the Nile?', pointValue: 400 },
                                { clueText: 'This country has the most time zones', answer: 'What is France?', pointValue: 600 },
                                { clueText: 'This mountain is the tallest on Earth', answer: 'What is Mount Everest?', pointValue: 800 },
                                { clueText: 'This desert is the largest hot desert in the world', answer: 'What is the Sahara?', pointValue: 1000 },
                            ],
                        },
                    },
                    {
                        name: 'Pop Culture',
                        displayOrder: 4,
                        questions: {
                            create: [
                                { clueText: 'This superhero is known as the Dark Knight', answer: 'Who is Batman?', pointValue: 200 },
                                { clueText: 'This band performed "Bohemian Rhapsody"', answer: 'Who is Queen?', pointValue: 400 },
                                { clueText: 'This streaming service created "Stranger Things"', answer: 'What is Netflix?', pointValue: 600 },
                                { clueText: 'This wizard attended Hogwarts School', answer: 'Who is Harry Potter?', pointValue: 800 },
                                { clueText: 'This video game franchise features Mario and Luigi', answer: 'What is Super Mario Bros?', pointValue: 1000 },
                            ],
                        },
                    },
                    {
                        name: 'Sports',
                        displayOrder: 5,
                        questions: {
                            create: [
                                { clueText: 'This sport uses a puck', answer: 'What is Hockey?', pointValue: 200 },
                                { clueText: 'This tennis tournament is played on grass courts', answer: 'What is Wimbledon?', pointValue: 400 },
                                { clueText: 'This country has won the most FIFA World Cups', answer: 'What is Brazil?', pointValue: 600 },
                                { clueText: 'This basketball player is known as "The King"', answer: 'Who is LeBron James?', pointValue: 800 },
                                { clueText: 'This Olympic sport combines skiing and shooting', answer: 'What is Biathlon?', pointValue: 1000 },
                            ],
                        },
                    },
                    {
                        name: 'Literature',
                        displayOrder: 6,
                        questions: {
                            create: [
                                { clueText: 'This author wrote "Romeo and Juliet"', answer: 'Who is William Shakespeare?', pointValue: 200 },
                                { clueText: 'This novel begins with "Call me Ishmael"', answer: 'What is Moby-Dick?', pointValue: 400 },
                                { clueText: 'This author created the detective Sherlock Holmes', answer: 'Who is Arthur Conan Doyle?', pointValue: 600 },
                                { clueText: 'This dystopian novel features Big Brother', answer: 'What is 1984?', pointValue: 800 },
                                { clueText: 'This author wrote "One Hundred Years of Solitude"', answer: 'Who is Gabriel García Márquez?', pointValue: 1000 },
                            ],
                        },
                    },
                ],
            },
        },
    });

    console.log(`✅ Created game: ${game.title} (ID: ${game.id})`);
    console.log('✅ Created 6 categories with 5 questions each');
    console.log('🎉 Seeding complete!');
}

main()
    .catch((e) => {
        console.error('❌ Seeding failed:', e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
