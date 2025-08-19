export default {
  test: {
    environment: "node", // voor backend/projecten zonder frontend
    globals: true, // zo kun je 'describe', 'it', etc. zonder import gebruiken
  },
};
