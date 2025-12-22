import "./App.css";
import { gql } from "@apollo/client";
import { useMutation, useQuery } from "@apollo/client/react";
import { useState } from "react";

const GET_USERS = gql`
  query GetUsers {
    getUsers {
      id
      age
      name
      isMarried
    }
  }
`;

const GET_USER_BY_ID = gql`
  query GetUserById($id: ID!) {
    getUserById(id: $id) {
      id
      age
      name
      isMarried
    }
  }
`;

const CREATE_USER = gql`
  mutation CreateUser($name: String!, $age: Int!, $isMarried: Boolean!) {
    createUser(name: $name, age: $age, isMarried: $isMarried) {
      name
      isMarried
    }
  }
`;

const DELETE_USER = gql`
  mutation DeleteUser($id: ID!) {
    deleteUser(id: $id) {
      name
    }
  }
`;

const EDIT_USER = gql`
  mutation EditUser(
    $id: ID!
    $name: String!
    $age: Int!
    $isMarried: Boolean!
  ) {
    editUser(id: $id, name: $name, age: $age, isMarried: $isMarried) {
      name
    }
  }
`;

function App() {
  const [newUser, setNewUser] = useState({
    name: "",
    age: "",
    isMarried: "",
  });
  const [selectedUser, setSelectedUser] = useState({
    name: "",
    age: "",
    isMarried: "",
  });
  const [selectUserToEdit, setSelectUserToEdit] = useState(false);
  const {
    data: usersData,
    error: isUsersDataError,
    loading: isUsersDataLoading,
  } = useQuery(GET_USERS);
  const {
    data: userDataById,
    // error: isUserDataByIdError,
    loading: isUserDataByIdLoading,
  } = useQuery(GET_USER_BY_ID, {
    variables: { id: selectedUser?.id ?? "1" },
  });

  const [createUser] = useMutation(CREATE_USER, {
    refetchQueries: [GET_USERS, "GetUsers"],
  });

  const [deleteUser] = useMutation(DELETE_USER, {
    refetchQueries: [GET_USERS, "GetUsers"],
  });
  const [editUser] = useMutation(EDIT_USER, {
    refetchQueries: [GET_USERS, "GetUsers"],
  });

  const handleCreateUser = async () => {
    selectUserToEdit
      ? editUser({
          variables: {
            name: newUser?.name,
            age: Number(newUser.age),
            isMarried: newUser.isMarried,
            id: newUser.id,
          },
        })
      : createUser({
          variables: {
            name: newUser.name,
            age: Number(newUser.age),
            isMarried: false,
          },
        });
  };

  const handleDeleteUser = (id) => {
    deleteUser({
      variables: {
        id: id,
      },
    });
  };

  const handleUpdateUser = (user) => {
    console.log(user);
    setNewUser(user);
    setSelectUserToEdit(true);
  };

  if (isUsersDataLoading) {
    return <p>Loading...</p>;
  }

  if (isUsersDataError) {
    return <p>{isUsersDataError.message}</p>;
  }
  return (
    <>
      <div>
        <input
          placeholder="Name"
          onChange={(e) =>
            setNewUser((prev) => ({
              ...prev,
              name: e.target.value,
            }))
          }
          value={newUser.name}
        />
        <input
          placeholder="Age"
          type="number"
          onChange={(e) =>
            setNewUser((prev) => ({
              ...prev,
              age: e.target.value,
            }))
          }
          value={newUser.age}
        />
        <button onClick={handleCreateUser}>Create User</button>
      </div>
      <h1>Users</h1>
      <div>
        {isUserDataByIdLoading ? (
          <p>Loading user...</p>
        ) : (
          <h1>Choosen User:{userDataById.getUserById.name}</h1>
        )}
      </div>
      <div>
        {usersData.getUsers.map((user) => {
          return (
            <div key={user.id}>
              <p onClick={() => setSelectedUser(user)}>Name: {user.name}</p>
              <p>Age: {user.age}</p>
              <p>Is user married: {user.isMarried ? "Yes" : "No"}</p>
              <button onClick={() => handleDeleteUser(user.id)}>Delete</button>
              <button onClick={() => handleUpdateUser(user)}>Edit</button>
            </div>
          );
        })}
      </div>
    </>
  );
}

export default App;
