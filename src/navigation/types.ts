export type RootStackParamList = {
  Auth: undefined;
  BoatSelect: undefined;
  AddBoat: undefined;
  Main: undefined;
  AddTask: { machineryId?: string } | undefined;
  AddMachinery: undefined;
  MachineryDetail: { machineryId: string };
  TaskDetail: { taskId: string };
};

export type MainTabParamList = {
  Home: undefined;
  Machinery: undefined;
  Tasks: undefined;
  Logbook: undefined;
};
