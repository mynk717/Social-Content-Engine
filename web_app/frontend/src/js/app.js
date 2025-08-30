import React from 'react';
import Framework7React, { App, View, Page, Navbar, Block, Button } from 'framework7-react/bundle';
import Framework7 from 'framework7/lite-bundle';

// Import Framework7 React plugin
Framework7.use(Framework7React);

const f7params = {
  name: 'Social Content Engine',
  theme: 'auto',
  id: 'com.socialcontentengine.app',
};

export default function MyApp() {
  return (
    <App {...f7params}>
      <View main>
        <Page>
          <Navbar title="Content Engine Dashboard" />
          <Block>
            <h2>Welcome to Social Content Engine</h2>
            <Button fill>Test Backend Connection</Button>
          </Block>
        </Page>
      </View>
    </App>
  );
}
