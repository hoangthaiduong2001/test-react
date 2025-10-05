import Table from "./components/table";

type User = {
  id: string;
  name: string;
  age: string;
};

type UserListProps = {
  users: User[];
};

const UserList = ({ users }: UserListProps) => {
  return (
    <section style={{ padding: "40px" }}>
      <Table
        rows={users}
        columns={[
          {
            key: "id",
            title: "ID",
            renderRow(row) {
              return <div style={{ color: "blue" }}>{row.id}</div>;
            },
          },
          { key: "name", title: "Name" },
          { key: "age", title: "Age" },
        ]}
      />
    </section>
  );
};

export default UserList;
