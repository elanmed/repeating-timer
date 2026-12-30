import {} from "piu/MC";

new Application(null, {
  skin: new Skin({ fill: "#0055FF" }),
  contents: [
    new Label(null, {
      top: 0,
      bottom: 0,
      left: 0,
      right: 0,
      string: "Repeating Timer",
      style: new Style({
        font: "bold 20px Leco",
        color: "white",
        horizontal: "center",
        vertical: "middle",
      }),
    }),
  ],
});
