// import { Button, Checkbox, Input, Text } from '@components/atoms';
// import { LabelledInput } from '@components/molecules';

import { Button, Chip, Icon, Input, Label, Select, TextArea } from '@components/atoms';
import { RadioOption, RadioButtonGroup, CheckboxGroup, CheckboxOption, Alert, SearchBox } from '@components/molecules';
import { IoMdNotificationsOutline } from 'react-icons/io';
import { useState } from 'react';
import { Action, ActionPanel, Modal, SignUpForm, Table } from '@components/organisms';
import { IoMdContrast } from 'react-icons/io';
import { BsFillQuestionSquareFill } from 'react-icons/bs';
import { VscOutput } from 'react-icons/vsc';
import { MdOutlineComputer } from 'react-icons/md';

function HomePage() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const actions: Action[] = [
    {
      id: 1,
      icon: BsFillQuestionSquareFill,
      title: 'Questions',
      onActionInvoke: () => {
        setIsModalOpen(!isModalOpen);
      },
    },
    {
      id: 2,
      icon: VscOutput,
    },
    {
      id: 3,
      icon: IoMdContrast,
    },
    {
      id: 4,
      icon: MdOutlineComputer,
    },
  ];

  const options: RadioOption[] = [
    { value: 'option1', label: 'Inheretence' },
    { value: 'option2', label: 'Polymorphism' },
    { value: 'option3', label: 'Abstraction' },
    { value: 'option4', label: 'Encapsulation' },
    { value: 'option5', label: 'Cohersion' },
  ];

  const [selectedOption, setSelectedOption] = useState<string>('option1');
  const [selections, setSelections] = useState<string[]>([]);

  const handleRadioChange = (event: string) => {
    setSelectedOption(event);
  };

  const cbOptions: CheckboxOption[] = [
    { value: 'option1', label: 'Inheretence' },
    { value: 'option2', label: 'Polymorphism' },
    { value: 'option3', label: 'Abstraction' },
    { value: 'option4', label: 'Encapsulation' },
    { value: 'option5', label: 'Cohersion' },
  ];

  const data: { id: number; name: string; email: string; age: number }[] = [
    { id: 1, name: 'John Doe', email: 'john@example.com', age: 30 },
    { id: 2, name: 'Jane Smith', email: 'jane@example.com', age: 25 },
    {
      id: 3,
      name: 'Alice Johnson ',
      email: 'alice@example.com',
      age: 35,
    },
  ];

  const columns = [
    { header: 'ID', accessor: 'id' },
    { header: 'Name', accessor: 'name' },
    { header: 'Email', accessor: 'email' },
    { header: 'Age', accessor: 'age' },
  ];

  return (
    <div className="p-10">
      <Table
        columns={columns}
        data={data}
        keySelector="id"
        varient={{ border: 'all', hover: 'row' }}
        onEdit={() => {}}
        onDelete={() => {}}
      />

      <h2 className="my-10 text-lg">Sample components in libraray</h2>
      <div className="fixed top-5 right-10">
        <Icon icon={IoMdNotificationsOutline} />
      </div>
      <Chip type="danger" label="Sandip Shelke" onRemove={() => {}} />

      <div className="flex justify-between my-2">
        <Alert type="success" message="Email verified successfully" />
        <Alert type="error" message="Invalid EmailId" />
        <Alert type="info" message="Just to let u know" />
        <Alert type="warning" message="This could create an issue" />
      </div>
      <div className="flex justify-center items-center">
        <ActionPanel position="bottom" labelPosition="bottom" actionConfig={actions}></ActionPanel>
        <div className="App">
          <header className="App-header">
            <Button onClick={() => setIsModalOpen(!isModalOpen)}>This is new Modal comp click to open model</Button>
          </header>
          <Modal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(!isModalOpen)}
            title="Create Test"
            width={50}
            height={{
              value: 50,
              unit: 'px',
            }}
            onSubmit={() => {}}
          >
            <SignUpForm />
            <SignUpForm />
          </Modal>
        </div>
      </div>

      {/* <div className="container mx-auto p-4">
        <Table data={data} columns={columns} />
      </div> */}

      <form className="flex flex-col w-full gap-5">
        <div className="flex flex-col gap-2">
          <SearchBox onChange={(value) => console.log(value)} />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Labelled Input</Label>
          <Input name="a" onChange={() => {}} />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Select Component</Label>
          <Select
            options={[
              { label: 'India', value: 'IN' },
              { label: 'Aus', value: 'US' },
              { label: 'England', value: 'EN' },
            ]}
            onChange={() => {}}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Radio Group</Label>
          <h1 className=" mb-4">Which is not oops? </h1>
          <RadioButtonGroup
            name="options"
            options={options}
            selectedValue={selectedOption}
            onChange={handleRadioChange}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label>Checkbox Group</Label>
          <h1 className="mb-4">Which of this is oops?</h1>
          <CheckboxGroup
            name="demo"
            options={cbOptions}
            selectedValues={selections}
            onChange={(v) => {
              setSelections(v);
              console.log(v);
            }}
          />
        </div>

        <div className="flex flex-col gap-2">
          <Label>Text area</Label>
          <TextArea name="user" onChange={() => {}} />
        </div>

        <div className="flex w-1/6 flex-col gap-2">
          <Label>Sample Button</Label>
          <Button onClick={() => {}}>SUBMIT</Button>
        </div>
      </form>
    </div>
  );
}

export { HomePage };
