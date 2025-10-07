import React, { useEffect, useState } from "react";
import { Card, List, Image, Spin, Empty, Typography, Tooltip, Button } from "antd";

const { Title, Text } = Typography;

export default function Recent({ reloadTrigger }) {
  const [interactions, setInteractions] = useState([]);
  const [selectedInteraction, setSelectedInteraction] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    //if (!reloadTrigger) return; // only fetch when modal is open

    const fetchInteractions = async () => {
      setLoading(true);
      const storedUser = sessionStorage.getItem("snap-user");
      if (storedUser) {
        const userObj = JSON.parse(storedUser);
        const userId = userObj.user_id;

        try {
          const res = await fetch(`/api/snapscribe/interactions/${userId}`);
          if (!res.ok) throw new Error("Failed to fetch interactions");
          const data = await res.json();
          setInteractions(data);
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      } else {
        setInteractions([]);
        setLoading(false);
      }
    };

    fetchInteractions();
  }, [reloadTrigger]);

  if (loading) return <Spin size="large" style={{ display: "block", margin: "50px auto" }} />;

  if (!interactions.length) return <Empty description="No interactions found" style={{ marginTop: 50 }} />;

  // return (
  //   <div style={{ overflowX: "hidden", margin: "0 auto" }}>
  //     <List
  //       grid={{ gutter: 16, column: 1 }}
  //       dataSource={interactions}
  //       renderItem={(interaction) => (
  //         <List.Item>
  //           <Card hoverable bordered style={{ padding: 0, borderRadius: 12, boxShadow: "0 2px 8px rgba(0,0,0,0.1)" }} bodyStyle={{ padding: 5 }}>
  //             <div
  //               style={{
  //                 display: "flex",
  //                 alignItems: "flex-start",
  //                 gap: "16px",
  //               }}
  //             >
  //               <div style={{ width: "40%"}}>
  //               {interaction.log_type === "llm" && interaction.thumb_url ? (
  //                 <Image
  //                   src={`https://snapscribe.b-cdn.net/${interaction.thumb_url}`}
  //                   alt="interaction"
  //                   style={{ borderRadius: 8 }}
  //                   width={"auto"}
  //                   height={60}
  //                 />
  //               ) : (
  //                 <Image
  //                   src={interaction.thumb_url}
  //                   alt="interaction"
  //                   style={{ borderRadius: 8 }}
  //                   width={"auto"}
  //                   height={60}
  //                 />
  //               )}
  //               </div>
  //               <div style={{ width: "60%"}}>
  //                 {" "}
  //                 <Text style={{ background: "#34e6b0", padding: "2px 4px", borderRadius: "15px", fontWeight: "bold" }}>
  //                   {interaction.mode}
  //                   {interaction.mode === "Translate" &&
  //                     ` - ${interaction.prompt}`}
  //                 </Text>
  //                 <p style={{ marginBottom: "0px" }}>
  //                   <Text ellipsis style={{ display: "inline-block", maxWidth: 180, }}>{interaction.output}</Text>
  //                 </p>
  //               </div>
  //             </div>
  //           </Card>
  //         </List.Item>
  //       )}
  //     />
  //   </div>
  // );

  return (
    <div style={{ overflowX: "hidden", margin: "0 auto" }}>
      {/* If no interaction selected → show list */}
      {!selectedInteraction && (
        <List
          grid={{ gutter: 16, column: 1 }}
          dataSource={interactions}
          renderItem={(interaction) => (
            <List.Item>
              <Card
                hoverable
                bordered
                style={{
                  padding: 0,
                  borderRadius: 12,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
                }}
                bodyStyle={{ padding: 5 }}
                onClick={() => setSelectedInteraction(interaction)} // switch to detail view
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "flex-start",
                    gap: "16px",
                  }}
                >
                  <div style={{ width: "40%" }}>
                      <Image
                        src={interaction.thumb_url}
                        alt="interaction"
                        style={{ borderRadius: 8 }}
                        width="auto"
                        height={60}
                        preview={false}
                      />
                  </div>
                  <div style={{ width: "60%" }}>
                    <Text
                      style={{
                        background: "#34e6b0",
                        padding: "2px 4px",
                        borderRadius: "15px",
                        fontWeight: "bold",
                      }}
                    >
                      {interaction.mode}
                      {interaction.mode === "Translate" &&
                        ` - ${interaction.prompt}`}
                    </Text>
                    <p style={{ marginBottom: "0px" }}>
                      <Text
                        ellipsis
                        style={{
                          display: "inline-block",
                          maxWidth: 180,
                        }}
                      >
                        {interaction.output}
                      </Text>
                    </p>
                  </div>
                </div>
              </Card>
            </List.Item>
          )}
        />
      )}

      {/* If interaction selected → show detail */}
      {selectedInteraction && (
        <Card
          bordered
          style={{
            borderRadius: 12,
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            padding: 0,
          }}
        >
          <Button style={{ border: "1px solid" }} type="link" onClick={() => setSelectedInteraction(null)}>
            ← Back
          </Button>

          <div style={{ marginTop: 10 }}>
            <Text
              style={{
                background: "#34e6b0",
                padding: "2px 4px",
                borderRadius: "15px",
                fontWeight: "bold",
              }}
            >
              {selectedInteraction.mode}
              {selectedInteraction.mode === "Translate" &&
                ` - ${selectedInteraction.prompt}`}
            </Text>
            <p>
            {selectedInteraction.log_type === "llm" && selectedInteraction.thumb_url ? (
              <Image
                src={`https://snapscribe.b-cdn.net/${selectedInteraction.img_url}`}
                alt="interaction"
                style={{ borderRadius: 8 }}
                width="auto"
                maxHeight={120}
                preview={false}
              />
            ) : (
              <Image
                src={selectedInteraction.img_url}
                alt="interaction"
                style={{ borderRadius: 8 }}
                width="auto"
                maxHeight={120}
                preview={false}
              />
            )}
            </p>
            <p>
              {selectedInteraction.output}
            </p>
          </div>
        </Card>
      )}
    </div>
  );


}
