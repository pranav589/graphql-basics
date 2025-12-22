import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";

let users = [
  {
    id: "1",
    name: "Jon Doe",
    age: 30,
    isMarried: true,
  },
  {
    id: "2",
    name: "Jane Doe",
    age: 25,
    isMarried: false,
  },
  {
    id: "3",
    name: "Jack Sparrow",
    age: 27,
    isMarried: false,
  },
];

const typeDefs = `
    type Query{
        getUsers: [User]
        getUserById(id: ID!): User 
    }

    type Mutation{
        createUser(name:String!, age:Int!, isMarried:Boolean!): User
        deleteUser(id:ID!): User
        editUser(id:ID!,name:String!,age:Int!,isMarried:Boolean!):User
    }

    type User{
        id: ID
        name: String
        age: Int
        isMarried: Boolean
    }
    
`;

//functions which helps the query, mutations to do actual thing with DB
const resolvers = {
  Query: {
    getUsers: () => {
      // Here we can make a DB call
      return users;
    },
    getUserById: (parent, args) => {
      //parent- lets us access the parent, which in our case is Query.
      //If another layer was there inside getUserById, then from parent we would have access to getUserById
      const id = args.id;
      return users.find((user) => user.id === id);
    },
  },
  Mutation: {
    createUser: (parent, args) => {
      const { name, age, isMarried } = args;
      const newUser = {
        id: (users.length + 1).toString(),
        name,
        age,
        isMarried,
      };
      users.push(newUser);
      return newUser;
    },
    deleteUser: (parent, args) => {
      const id = args.id;
      users = users.filter((user) => user.id !== id);
      return true;
    },
    editUser: (parent, args) => {
      const { id, name, age, isMarried } = args;
      const updatedUsers = users.map((user) => {
        if (user.id === id) {
          return {
            ...user,
            name,
            age,
            isMarried,
          };
        }
        return { ...user };
      });
      users = updatedUsers;
      return true;
    },
  },
};

const server = new ApolloServer({ typeDefs, resolvers });

const { url } = await startStandaloneServer(server, {
  listen: {
    port: 4000,
  },
});

console.log(`Server running on ${url}`);
