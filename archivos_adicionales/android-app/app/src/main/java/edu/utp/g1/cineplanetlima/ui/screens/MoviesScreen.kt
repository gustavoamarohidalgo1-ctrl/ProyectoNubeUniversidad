package edu.utp.g1.cineplanetlima.ui.screens

import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.outlined.CalendarToday
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.LocationOn
import androidx.compose.material.icons.outlined.TheaterComedy
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.model.Movie
import edu.utp.g1.cineplanetlima.model.MovieBadge
import edu.utp.g1.cineplanetlima.model.MovieStatus
import edu.utp.g1.cineplanetlima.state.CineplanetViewModel
import edu.utp.g1.cineplanetlima.theme.CineplanetColors
import edu.utp.g1.cineplanetlima.ui.components.HDImage

@Composable
fun MoviesScreen(
    vm: CineplanetViewModel,
    onOpenMovie: (Movie) -> Unit
) {
    var selectedStatus by remember { mutableStateOf(MovieStatus.CARTELERA) }
    var showCityMenu by remember { mutableStateOf(false) }
    var showGenreMenu by remember { mutableStateOf(false) }
    var showDateMenu by remember { mutableStateOf(false) }

    val filtered = remember(selectedStatus, vm.selectedGenre) {
        MockCatalog.movies.filter { movie ->
            movie.status == selectedStatus &&
                (vm.selectedGenre == "Todos" || movie.primaryGenre == vm.selectedGenre)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.White)
    ) {
        // Primary Sub-Tabs: En Cartelera | Próximos Estrenos (crimson active bar)
        Row(modifier = Modifier.fillMaxWidth()) {
            MovieStatus.entries.forEach { status ->
                val active = selectedStatus == status
                Column(
                    modifier = Modifier
                        .weight(1f)
                        .clickable { selectedStatus = status },
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text(
                        text = status.label,
                        color = if (active) CineplanetColors.Crimson else CineplanetColors.TextSecondary,
                        fontSize = 14.sp,
                        fontWeight = if (active) FontWeight.ExtraBold else FontWeight.SemiBold,
                        modifier = Modifier.padding(vertical = 13.dp)
                    )
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(3.dp)
                            .background(if (active) CineplanetColors.Crimson else Color.Transparent)
                    )
                }
            }
        }
        HorizontalDivider(color = CineplanetColors.Divider, thickness = 0.8.dp)

        // Exact 3-column filter bar: Ciudad | Género | Hoy
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(46.dp)
                .background(CineplanetColors.White),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Box(modifier = Modifier.weight(1f)) {
                FilterCell(Icons.Outlined.LocationOn, vm.selectedCity) { showCityMenu = true }
                DropdownMenu(expanded = showCityMenu, onDismissRequest = { showCityMenu = false }) {
                    MockCatalog.cities.forEach { city ->
                        DropdownMenuItem(
                            text = { Text(city, fontWeight = if (city == vm.selectedCity) FontWeight.Bold else FontWeight.Normal) },
                            onClick = {
                                vm.selectedCity = city
                                MockCatalog.cinemas.firstOrNull { it.city == city }?.let { vm.selectedCinema = it }
                                showCityMenu = false
                            }
                        )
                    }
                }
            }
            VerticalThinDivider()
            Box(modifier = Modifier.weight(1f)) {
                FilterCell(Icons.Outlined.TheaterComedy, vm.selectedGenre) { showGenreMenu = true }
                DropdownMenu(expanded = showGenreMenu, onDismissRequest = { showGenreMenu = false }) {
                    MockCatalog.genres.forEach { g ->
                        DropdownMenuItem(
                            text = { Text(g, fontWeight = if (g == vm.selectedGenre) FontWeight.Bold else FontWeight.Normal) },
                            onClick = {
                                vm.selectedGenre = g
                                showGenreMenu = false
                            }
                        )
                    }
                }
            }
            VerticalThinDivider()
            Box(modifier = Modifier.weight(1f)) {
                val dateOpt = MockCatalog.dates[vm.selectedDateIndex]
                FilterCell(Icons.Outlined.CalendarToday, dateOpt.shortLabel) { showDateMenu = true }
                DropdownMenu(expanded = showDateMenu, onDismissRequest = { showDateMenu = false }) {
                    MockCatalog.dates.forEachIndexed { idx, opt ->
                        DropdownMenuItem(
                            text = { Text(opt.fullLabel, fontWeight = if (idx == vm.selectedDateIndex) FontWeight.Bold else FontWeight.Normal) },
                            onClick = {
                                vm.selectedDateIndex = idx
                                showDateMenu = false
                            }
                        )
                    }
                }
            }
        }
        HorizontalDivider(color = CineplanetColors.Divider, thickness = 0.8.dp)

        // 2-column edge-to-edge poster grid (matching official Cineplanet mobile design)
        if (filtered.isEmpty()) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text(
                    text = "Sin funciones para el género ${vm.selectedGenre}.",
                    color = CineplanetColors.TextSecondary,
                    fontSize = 14.sp
                )
            }
        } else {
            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                modifier = Modifier.fillMaxSize(),
                horizontalArrangement = Arrangement.spacedBy(1.dp),
                verticalArrangement = Arrangement.spacedBy(1.dp)
            ) {
                items(filtered, key = { it.id }) { movie ->
                    val isFav = movie.id in vm.favoriteMovieIds
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .aspectRatio(0.68f)
                            .clickable { onOpenMovie(movie) }
                    ) {
                        HDImage(
                            resId = MockCatalog.drawableResFor(movie.posterKey),
                            contentDescription = movie.title,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxSize()
                        )
                        // Top badge ribbon (Estreno / Pre-venta / Próximo)
                        movie.badge?.let { badge ->
                            val ribbonColor = when (badge) {
                                MovieBadge.ESTRENO -> CineplanetColors.Crimson
                                MovieBadge.PREVENTA -> CineplanetColors.Navy
                                MovieBadge.PROXIMO -> Color(0xFF334155)
                            }
                            Box(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .background(ribbonColor)
                                    .padding(vertical = 4.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = badge.label.uppercase(),
                                    color = Color.White,
                                    fontSize = 10.5.sp,
                                    fontWeight = FontWeight.Black,
                                    letterSpacing = 0.8.sp
                                )
                            }
                        }

                        // Favorite heart button
                        Box(
                            modifier = Modifier
                                .align(Alignment.TopEnd)
                                .padding(top = if (movie.badge != null) 28.dp else 8.dp, end = 8.dp)
                                .size(30.dp)
                                .clip(CircleShape)
                                .background(Color.Black.copy(alpha = 0.45f))
                                .clickable { vm.toggleFavoriteMovie(movie.id) },
                            contentAlignment = Alignment.Center
                        ) {
                            Icon(
                                imageVector = if (isFav) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder,
                                contentDescription = "Favorito",
                                tint = if (isFav) CineplanetColors.CrimsonBright else Color.White,
                                modifier = Modifier.size(16.dp)
                            )
                        }

                        // Bottom title gradient overlay
                        Box(
                            modifier = Modifier
                                .align(Alignment.BottomCenter)
                                .fillMaxWidth()
                                .background(
                                    Brush.verticalGradient(
                                        listOf(Color.Transparent, Color(0xD9051226))
                                    )
                                )
                                .padding(horizontal = 10.dp, vertical = 10.dp)
                        ) {
                            Column {
                                Text(
                                    text = movie.title,
                                    color = Color.White,
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    maxLines = 2,
                                    overflow = TextOverflow.Ellipsis,
                                    lineHeight = 16.sp
                                )
                                Text(
                                    text = "${movie.primaryGenre} · ${movie.durationMin}m · ${movie.rating}",
                                    color = Color.White.copy(alpha = 0.85f),
                                    fontSize = 10.5.sp
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun FilterCell(icon: ImageVector, label: String, onClick: () -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxSize()
            .clickable(onClick = onClick)
            .padding(horizontal = 6.dp),
        horizontalArrangement = Arrangement.Center,
        verticalAlignment = Alignment.CenterVertically
    ) {
        Icon(icon, contentDescription = null, tint = CineplanetColors.Navy, modifier = Modifier.size(16.dp))
        Spacer(Modifier.width(5.dp))
        Text(
            text = label,
            color = CineplanetColors.Navy,
            fontSize = 12.5.sp,
            fontWeight = FontWeight.Bold,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
    }
}

@Composable
private fun VerticalThinDivider() {
    Box(
        modifier = Modifier
            .width(1.dp)
            .height(24.dp)
            .background(CineplanetColors.Divider)
    )
}
