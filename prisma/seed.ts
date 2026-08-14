import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";

const prisma = new PrismaClient({
  adapter: new PrismaBetterSqlite3({ url: process.env.DATABASE_URL! }),
});

const DEMO_PASSWORD = "password123";

function daysFromNow(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(20, 0, 0, 0);
  return date;
}

const posters = {
  interstellar:
    "https://upload.wikimedia.org/wikipedia/en/b/bc/Interstellar_film_poster.jpg",
  darkKnight:
    "https://upload.wikimedia.org/wikipedia/en/1/1c/The_Dark_Knight_%282008_film%29.jpg",
  inception:
    "https://upload.wikimedia.org/wikipedia/en/2/2d/Inception_%282010%29_theatrical_poster.jpg",
  matrix: "https://upload.wikimedia.org/wikipedia/en/c/c1/The_Matrix_Poster.jpg",
  arrival: "https://upload.wikimedia.org/wikipedia/en/d/df/Arrival%2C_Movie_Poster.jpg",
  spiritedAway:
    "https://upload.wikimedia.org/wikipedia/en/d/db/Spirited_Away_Japanese_poster.png",
  parasite: "https://upload.wikimedia.org/wikipedia/en/5/53/Parasite_%282019_film%29.png",
  grandBudapest:
    "https://upload.wikimedia.org/wikipedia/en/a/a6/The_Grand_Budapest_Hotel_Poster.jpg",
  spiderVerse:
    "https://upload.wikimedia.org/wikipedia/en/1/15/Spider-Man_Into_the_Spider-Verse_poster.png",
  madMax: "https://upload.wikimedia.org/wikipedia/en/6/6e/Mad_Max_Fury_Road_newposter.jpg",
  knivesOut: "https://upload.wikimedia.org/wikipedia/en/f/fd/Knives_Out_poster.jpeg",
  everything:
    "https://upload.wikimedia.org/wikipedia/en/1/1e/Everything_Everywhere_All_at_Once.jpg",
  blade2049: "https://upload.wikimedia.org/wikipedia/en/9/9b/Blade_Runner_2049_poster.png",
};

async function main() {
  await prisma.vote.deleteMany();
  await prisma.movie.deleteMany();
  await prisma.movieNight.deleteMany();
  await prisma.session.deleteMany();
  await prisma.user.deleteMany();

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);

  const [ada, grace, linus] = await Promise.all([
    prisma.user.create({
      data: { name: "Ada Lovelace", email: "ada@example.com", passwordHash },
    }),
    prisma.user.create({
      data: { name: "Grace Hopper", email: "grace@example.com", passwordHash },
    }),
    prisma.user.create({
      data: { name: "Linus Torvalds", email: "linus@example.com", passwordHash },
    }),
  ]);

  const fridayNight = await prisma.movieNight.create({
    data: {
      title: "Friday Sci-Fi Night",
      description: "Something fun to watch with friends. Snacks provided, opinions optional.",
      date: daysFromNow(6),
      status: "PLANNED",
      creatorId: ada.id,
      movies: {
        create: [
          {
            title: "Interstellar",
            year: 2014,
            description: "A team travels through a wormhole to find humanity a new home.",
            posterUrl: posters.interstellar,
            addedById: ada.id,
          },
          {
            title: "Inception",
            year: 2010,
            description: "A thief who steals secrets from dreams gets one last job.",
            posterUrl: posters.inception,
            addedById: grace.id,
          },
          {
            title: "The Matrix",
            year: 1999,
            description: "A hacker discovers the world he lives in is a simulation.",
            posterUrl: posters.matrix,
            addedById: linus.id,
          },
          {
            title: "Arrival",
            year: 2016,
            description: "A linguist is recruited to communicate with alien visitors.",
            posterUrl: posters.arrival,
            addedById: grace.id,
          },
          {
            title: "Blade Runner 2049",
            year: 2017,
            description: "A young blade runner uncovers a secret that could unravel society.",
            posterUrl: posters.blade2049,
            addedById: ada.id,
          },
        ],
      },
    },
    include: { movies: true },
  });

  const interstellar = fridayNight.movies.find((m) => m.title === "Interstellar")!;
  const inception = fridayNight.movies.find((m) => m.title === "Inception")!;

  await prisma.vote.createMany({
    data: [
      { userId: ada.id, movieId: interstellar.id, movieNightId: fridayNight.id },
      { userId: grace.id, movieId: interstellar.id, movieNightId: fridayNight.id },
      { userId: linus.id, movieId: inception.id, movieNightId: fridayNight.id },
    ],
  });

  await prisma.movieNight.create({
    data: {
      title: "Animation & Comfort Films",
      description: "Low stakes, high charm. Blankets encouraged.",
      date: daysFromNow(13),
      status: "PLANNED",
      creatorId: grace.id,
      movies: {
        create: [
          {
            title: "Spirited Away",
            year: 2001,
            description: "A girl wanders into a world of spirits and must find her way home.",
            posterUrl: posters.spiritedAway,
            addedById: grace.id,
          },
          {
            title: "Spider-Man: Into the Spider-Verse",
            year: 2018,
            description: "Miles Morales meets Spider-People from other dimensions.",
            posterUrl: posters.spiderVerse,
            addedById: ada.id,
          },
          {
            title: "The Grand Budapest Hotel",
            year: 2014,
            description: "A concierge and his lobby boy get caught up in a stolen painting.",
            posterUrl: posters.grandBudapest,
            addedById: linus.id,
          },
          {
            title: "My Neighbour Totoro",
            year: 1988,
            description: "Two sisters befriend a forest spirit in the countryside.",
            addedById: grace.id,
          },
        ],
      },
    },
  });

  const thrillerNight = await prisma.movieNight.create({
    data: {
      title: "Thriller Night (that already happened)",
      description: "We watched the winner. It was excellent. No notes.",
      date: daysFromNow(-9),
      status: "COMPLETED",
      creatorId: ada.id,
      movies: {
        create: [
          {
            title: "Parasite",
            year: 2019,
            description: "A poor family schemes their way into a wealthy household.",
            posterUrl: posters.parasite,
            addedById: ada.id,
          },
          {
            title: "Knives Out",
            year: 2019,
            description: "A detective investigates the death of a mystery novelist.",
            posterUrl: posters.knivesOut,
            addedById: linus.id,
          },
          {
            title: "The Dark Knight",
            year: 2008,
            description: "Batman faces a criminal mastermind who wants to watch it all burn.",
            posterUrl: posters.darkKnight,
            addedById: grace.id,
          },
          {
            title: "Mad Max: Fury Road",
            year: 2015,
            description: "A woman rebels against a tyrant in search of her homeland.",
            posterUrl: posters.madMax,
            addedById: linus.id,
          },
          {
            title: "Everything Everywhere All at Once",
            year: 2022,
            description:
              "A laundromat owner must connect with parallel-universe versions of herself.",
            posterUrl: posters.everything,
            addedById: grace.id,
          },
        ],
      },
    },
    include: { movies: true },
  });

  const parasite = thrillerNight.movies.find((m) => m.title === "Parasite")!;
  const darkKnight = thrillerNight.movies.find((m) => m.title === "The Dark Knight")!;

  await prisma.vote.createMany({
    data: [
      { userId: ada.id, movieId: parasite.id, movieNightId: thrillerNight.id },
      { userId: linus.id, movieId: parasite.id, movieNightId: thrillerNight.id },
      { userId: grace.id, movieId: darkKnight.id, movieNightId: thrillerNight.id },
    ],
  });

  console.log("Seed complete.");
  console.log(`  3 users     (password for all: ${DEMO_PASSWORD})`);
  console.log("    ada@example.com, grace@example.com, linus@example.com");
  console.log("  3 movie nights, 14 movies, 6 votes");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
