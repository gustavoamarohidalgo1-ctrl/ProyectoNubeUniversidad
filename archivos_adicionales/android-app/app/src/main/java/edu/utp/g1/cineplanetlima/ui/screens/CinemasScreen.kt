package edu.utp.g1.cineplanetlima.ui.screens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.outlined.FavoriteBorder
import androidx.compose.material.icons.outlined.LocationOn
import androidx.compose.material.icons.outlined.Theaters
import androidx.compose.material.icons.rounded.ChevronRight
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import edu.utp.g1.cineplanetlima.data.MockCatalog
import edu.utp.g1.cineplanetlima.model.CinemaFormat
import edu.utp.g1.cineplanetlima.model.MainTab
import edu.utp.g1.cineplanetlima.state.CineplanetViewModel
import edu.utp.g1.cineplanetlima.theme.CineplanetColors

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun CinemasScreen(vm: CineplanetViewModel) {
    var selectedDistrict by remember { mutableStateOf("Todos · Lima") }
    var selectedFormat by remember { mutableStateOf<CinemaFormat?>(null) }

    val limaDistricts = remember {
        listOf("Todos · Lima") + MockCatalog.cinemas.map { it.district }.distinct()
    }

    val cinemas = remember(selectedDistrict, selectedFormat, vm.favoriteCinemaIds.toList()) {
        MockCatalog.cinemas
            .filter { selectedDistrict == "Todos · Lima" || it.district == selectedDistrict }
            .filter { selectedFormat == null || selectedFormat in it.formats }
            .sortedByDescending { it.id in vm.favoriteCinemaIds }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(CineplanetColors.Canvas)
    ) {
        // Lima district filter bar (100% Lima Metropolitana)
        LazyRow(
            modifier = Modifier
                .fillMaxWidth()
                .background(CineplanetColors.White)
                .padding(vertical = 10.dp),
            contentPadding = PaddingValues(horizontal = 14.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp)
        ) {
            items(limaDistricts) { district ->
                val active = selectedDistrict == district
                Row(
                    modifier = Modifier
                        .clip(RoundedCornerShape(50))
                        .background(if (active) CineplanetColors.Navy else CineplanetColors.Canvas)
                        .clickable {
                            selectedDistrict = district
                        }
                        .padding(horizontal = 12.dp, vertical = 7.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(4.dp)
                ) {
                    Icon(
                        imageVector = Icons.Outlined.LocationOn,
                        contentDescription = null,
                        tint = if (active) Color.White else CineplanetColors.Navy,
                        modifier = Modifier.size(14.dp)
                    )
                    Text(
                        text = district,
                        color = if (active) Color.White else CineplanetColors.Navy,
                        fontSize = 12.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
            }
        }
        HorizontalDivider(color = CineplanetColors.Divider, thickness = 0.7.dp)

        // Format filter chips (2D, 3D, XTREME, PRIME, SCREENX, INFINITY)
        LazyRow(
            modifier = Modifier
                .fillMaxWidth()
                .background(CineplanetColors.White)
                .padding(vertical = 8.dp),
            contentPadding = PaddingValues(horizontal = 14.dp),
            horizontalArrangement = Arrangement.spacedBy(7.dp)
        ) {
            item {
                FormatFilterChip(
                    label = "Todas las salas",
                    selected = selectedFormat == null,
                    onClick = { selectedFormat = null }
                )
            }
            items(CinemaFormat.entries) { fmt ->
                FormatFilterChip(
                    label = fmt.label,
                    selected = selectedFormat == fmt,
                    onClick = { selectedFormat = if (selectedFormat == fmt) null else fmt }
                )
            }
        }

        // Authentic Android Google Play divider strip: "Opción más Cercana"
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .background(Color(0xFFE5EAF1))
                .padding(horizontal = 16.dp, vertical = 7.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = "Opción más Cercana · Favoritos primero",
                fontSize = 11.5.sp,
                fontWeight = FontWeight.Bold,
                color = CineplanetColors.TextSecondary
            )
            Text(
                text = "${cinemas.size} cines",
                fontSize = 11.5.sp,
                fontWeight = FontWeight.Bold,
                color = CineplanetColors.Navy
            )
        }

        LazyColumn(
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            items(cinemas, key = { it.id }) { cinema ->
                val isFav = cinema.id in vm.favoriteCinemaIds
                val isSelected = cinema.id == vm.selectedCinema.id

                Surface(
                    modifier = Modifier
                        .fillMaxWidth()
                        .clickable {
                            vm.selectedCinema = cinema
                            vm.selectedTab = MainTab.PELICULAS
                        },
                    shape = RoundedCornerShape(16.dp),
                    color = CineplanetColors.White,
                    shadowElevation = if (isSelected) 3.dp else 1.dp,
                    border = if (isSelected) androidx.compose.foundation.BorderStroke(1.5.dp, CineplanetColors.Navy) else null
                ) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(14.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        IconButton(
                            onClick = { vm.toggleFavoriteCinema(cinema.id) },
                            modifier = Modifier.size(34.dp)
                        ) {
                            Icon(
                                imageVector = if (isFav) Icons.Filled.Favorite else Icons.Outlined.FavoriteBorder,
                                contentDescription = "Favorito",
                                tint = if (isFav) CineplanetColors.Navy else CineplanetColors.TextMuted,
                                modifier = Modifier.size(22.dp)
                            )
                        }
                        Spacer(Modifier.width(8.dp))

                        Column(
                            modifier = Modifier.weight(1f),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp)
                            ) {
                                Text(
                                    text = cinema.name,
                                    color = CineplanetColors.Navy,
                                    fontSize = 15.5.sp,
                                    fontWeight = FontWeight.ExtraBold
                                )
                                Text(
                                    text = cinema.distanceKm,
                                    color = CineplanetColors.Crimson,
                                    fontSize = 11.5.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                            Text(
                                text = cinema.address,
                                color = CineplanetColors.TextSecondary,
                                fontSize = 12.sp
                            )
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Icon(Icons.Outlined.Theaters, null, tint = CineplanetColors.TextMuted, modifier = Modifier.size(13.dp))
                                Text(
                                    text = "${cinema.screens} salas · Retiro Express · ${cinema.district}",
                                    color = CineplanetColors.TextMuted,
                                    fontSize = 11.sp
                                )
                            }
                            Spacer(Modifier.height(2.dp))
                            FlowRow(
                                horizontalArrangement = Arrangement.spacedBy(5.dp),
                                verticalArrangement = Arrangement.spacedBy(5.dp)
                            ) {
                                cinema.formats.forEach { fmt ->
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(5.dp))
                                            .background(
                                                if (fmt == CinemaFormat.PRIME || fmt == CinemaFormat.INFINITY)
                                                    Color(0xFFDBEAFE)
                                                else CineplanetColors.Canvas
                                            )
                                            .padding(horizontal = 6.dp, vertical = 2.dp)
                                    ) {
                                        Text(
                                            text = fmt.label,
                                            fontSize = 10.sp,
                                            fontWeight = FontWeight.ExtraBold,
                                            color = CineplanetColors.Navy
                                        )
                                    }
                                }
                            }
                        }

                        Icon(
                            imageVector = Icons.Rounded.ChevronRight,
                            contentDescription = "Ver cartelera",
                            tint = CineplanetColors.Crimson,
                            modifier = Modifier.size(26.dp)
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun FormatFilterChip(label: String, selected: Boolean, onClick: () -> Unit) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(8.dp))
            .background(if (selected) CineplanetColors.Crimson else Color.White)
            .border(1.dp, if (selected) CineplanetColors.Crimson else CineplanetColors.Divider, RoundedCornerShape(8.dp))
            .clickable(onClick = onClick)
            .padding(horizontal = 10.dp, vertical = 5.dp)
    ) {
        Text(
            text = label,
            color = if (selected) Color.White else CineplanetColors.Navy,
            fontSize = 11.5.sp,
            fontWeight = FontWeight.Bold
        )
    }
}
