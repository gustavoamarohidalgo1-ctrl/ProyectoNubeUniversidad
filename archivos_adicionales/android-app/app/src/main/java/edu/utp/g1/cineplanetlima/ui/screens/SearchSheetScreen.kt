package edu.utp.g1.cineplanetlima.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.outlined.LocationOn
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.model.MainTab
import edu.utp.g1.cineplanetlima.model.Movie
import edu.utp.g1.cineplanetlima.state.CineplanetViewModel
import edu.utp.g1.cineplanetlima.theme.CineplanetColors
import edu.utp.g1.cineplanetlima.ui.components.HDImage

@Composable
fun SearchScreen(
    vm: CineplanetViewModel,
    onSelectMovie: (Movie) -> Unit,
    onClose: () -> Unit
) {
    var query by remember { mutableStateOf("") }
    val q = query.trim().lowercase()

    val movieMatches = remember(q) {
        if (q.isEmpty()) MockCatalog.movies.take(5)
        else MockCatalog.movies.filter { q in it.title.lowercase() || q in it.genre.lowercase() }
    }
    val cinemaMatches = remember(q) {
        if (q.isEmpty()) MockCatalog.cinemas.take(4)
        else MockCatalog.cinemas.filter { q in it.name.lowercase() || q in it.district.lowercase() || q in it.city.lowercase() }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.Canvas)
            .navigationBarsPadding()
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(CineplanetColors.White)
                .statusBarsPadding()
                .padding(horizontal = 8.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            IconButton(onClick = onClose) {
                Icon(Icons.AutoMirrored.Rounded.ArrowBack, contentDescription = "Cerrar", tint = CineplanetColors.Navy)
            }
            OutlinedTextField(
                value = query,
                onValueChange = { query = it },
                placeholder = { Text("Buscar películas o cines en Lima...", fontSize = 13.sp) },
                leadingIcon = { Icon(Icons.Outlined.Search, null, tint = CineplanetColors.Navy) },
                singleLine = true,
                modifier = Modifier.weight(1f)
            )
            Spacer(Modifier.width(8.dp))
        }
        HorizontalDivider(color = CineplanetColors.Divider)

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(16.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            item {
                Text("Películas (${movieMatches.size})", color = CineplanetColors.Navy, fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
            }
            items(movieMatches, key = { it.id }) { movie ->
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable {
                            onClose()
                            onSelectMovie(movie)
                        },
                    shape = RoundedCornerShape(14.dp),
                    color = CineplanetColors.White
                ) {
                    Row(
                        modifier = Modifier.padding(10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        HDImage(
                            resId = MockCatalog.drawableResFor(movie.posterKey),
                            contentDescription = movie.title,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier
                                .size(52.dp, 70.dp)
                                .clip(RoundedCornerShape(8.dp))
                        )
                        Column {
                            Text(movie.title, color = CineplanetColors.Navy, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                            Text("${movie.genre} · ${movie.durationMin} min · ${movie.rating}", color = CineplanetColors.TextSecondary, fontSize = 12.sp)
                        }
                    }
                }
            }

            item {
                Spacer(Modifier.height(6.dp))
                Text("Cines (${cinemaMatches.size})", color = CineplanetColors.Navy, fontSize = 13.sp, fontWeight = FontWeight.ExtraBold)
            }
            items(cinemaMatches, key = { it.id }) { cinema ->
                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable {
                            vm.selectedCinema = cinema
                            vm.selectedTab = MainTab.CINES
                            onClose()
                        },
                    shape = RoundedCornerShape(14.dp),
                    color = CineplanetColors.White
                ) {
                    Row(
                        modifier = Modifier.padding(12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp)
                    ) {
                        Icon(Icons.Outlined.LocationOn, null, tint = CineplanetColors.Crimson)
                        Column {
                            Text(cinema.name, color = CineplanetColors.Navy, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                            Text("${cinema.address} · ${cinema.distanceKm}", color = CineplanetColors.TextSecondary, fontSize = 11.5.sp)
                        }
                    }
                }
            }
        }
    }
}
