package com.myfamilypal.feature.assistant.adapters.outbound

import androidx.core.content.FileProvider

/** Its own class: a second plain `FileProvider` of another module would take the place of this one in the merged manifest. */
class PhotoFileProvider : FileProvider()
